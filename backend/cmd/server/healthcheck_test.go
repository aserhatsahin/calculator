package main

import (
	"context"
	"net"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
)

func TestHealthcheckPassesAgainstARunningServer(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	addr, _ := startServer(t, ctx, nil)

	port := addr[strings.LastIndex(addr, ":")+1:]
	if err := healthcheck(context.Background(), envWith(map[string]string{"PORT": port})); err != nil {
		t.Errorf("healthcheck() = %v, want nil", err)
	}
}

func TestHealthcheckFailsWithoutAServer(t *testing.T) {
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	port := listener.Addr().(*net.TCPAddr).Port
	listener.Close() // the port is now free and nothing answers on it

	err = healthcheck(context.Background(), envWith(map[string]string{"PORT": strconv.Itoa(port)}))
	if err == nil || !strings.Contains(err.Error(), "healthcheck") {
		t.Errorf("healthcheck() = %v, want a connection error", err)
	}
}

func TestHealthcheckRejectsInvalidConfiguration(t *testing.T) {
	err := healthcheck(context.Background(), envWith(map[string]string{"PORT": "abc"}))
	if err == nil || !strings.Contains(err.Error(), "PORT") {
		t.Errorf("healthcheck() = %v, want a PORT error", err)
	}
}

func TestHealthcheckFailsOnAnUnhealthyAnswer(t *testing.T) {
	unhealthy := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusServiceUnavailable)
	}))
	defer unhealthy.Close()

	port := unhealthy.URL[strings.LastIndex(unhealthy.URL, ":")+1:]
	err := healthcheck(context.Background(), envWith(map[string]string{"PORT": port}))
	if err == nil || !strings.Contains(err.Error(), "503") {
		t.Errorf("healthcheck() = %v, want a 503 error", err)
	}
}
