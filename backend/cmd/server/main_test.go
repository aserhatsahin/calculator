package main

import (
	"bufio"
	"context"
	"encoding/json"
	"io"
	"maps"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// startServer runs the real application on a free port, with env added to
// the environment, and returns its address and a channel that receives
// run's result.
func startServer(t *testing.T, ctx context.Context, env map[string]string) (string, <-chan error) {
	t.Helper()
	vars := map[string]string{"PORT": "0"}
	maps.Copy(vars, env)
	logReader, logWriter := io.Pipe()
	done := make(chan error, 1)
	go func() {
		done <- run(ctx, envWith(vars), logWriter)
		logWriter.Close()
	}()

	logs := bufio.NewScanner(logReader)
	for logs.Scan() {
		var entry struct {
			Msg  string `json:"msg"`
			Addr string `json:"addr"`
		}
		if json.Unmarshal(logs.Bytes(), &entry) == nil && entry.Msg == "server started" {
			go func() { _, _ = io.Copy(io.Discard, logReader) }() // keep the pipe flowing
			return strings.Replace(entry.Addr, "[::]", "127.0.0.1", 1), done
		}
	}
	t.Fatal("the server never logged that it started")
	return "", nil
}

func envWith(vars map[string]string) func(string) string {
	return func(key string) string { return vars[key] }
}

func TestServerAnswersAndShutsDownGracefully(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	addr, done := startServer(t, ctx, nil)

	resp, err := http.Post("http://"+addr+"/api/v1/operations/divide", "application/json",
		strings.NewReader(`{"operands":[1,4]}`))
	if err != nil {
		t.Fatalf("POST divide: %v", err)
	}
	body, _ := io.ReadAll(resp.Body)
	resp.Body.Close()

	if resp.StatusCode != http.StatusOK || !strings.Contains(string(body), `"result":0.25`) {
		t.Errorf("divide = %d %s", resp.StatusCode, body)
	}
	for _, header := range []string{"X-Request-ID", "X-Content-Type-Options"} {
		if resp.Header.Get(header) == "" {
			t.Errorf("middleware header %s is missing", header)
		}
	}

	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Errorf("run() = %v, want nil after a graceful shutdown", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("the server did not shut down")
	}
}

func TestRunRejectsInvalidConfiguration(t *testing.T) {
	err := run(context.Background(), envWith(map[string]string{"PORT": "abc"}), io.Discard)
	if err == nil || !strings.Contains(err.Error(), "PORT") {
		t.Errorf("run() = %v, want a PORT error", err)
	}
}

func TestRunReportsABusyPort(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	addr, _ := startServer(t, ctx, nil)

	port := addr[strings.LastIndex(addr, ":")+1:]
	err := run(context.Background(), envWith(map[string]string{"PORT": port}), io.Discard)
	if err == nil || !strings.Contains(err.Error(), "listen") {
		t.Errorf("run() on a busy port = %v, want a listen error", err)
	}
}

func TestRunServesTheFrontendFromStaticDir(t *testing.T) {
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte("<title>calc</title>"), 0o600); err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	addr, _ := startServer(t, ctx, map[string]string{"STATIC_DIR": dir})

	for path, want := range map[string]string{
		"/":                  "<title>calc</title>",
		"/api/v1/nothing":    `"code":"not_found"`,
		"/api/v1/operations": `"operations"`,
		"/healthz":           `"status"`,
	} {
		resp, err := http.Get("http://" + addr + path)
		if err != nil {
			t.Fatalf("GET %s: %v", path, err)
		}
		body, _ := io.ReadAll(resp.Body)
		resp.Body.Close()
		if !strings.Contains(string(body), want) {
			t.Errorf("GET %s = %d %s, want %s", path, resp.StatusCode, body, want)
		}
	}
}

func TestRunRejectsAStaticDirWithoutIndex(t *testing.T) {
	err := run(context.Background(), envWith(map[string]string{"STATIC_DIR": t.TempDir()}), io.Discard)
	if err == nil || !strings.Contains(err.Error(), "index.html") {
		t.Errorf("run() = %v, want an index.html error", err)
	}
}
