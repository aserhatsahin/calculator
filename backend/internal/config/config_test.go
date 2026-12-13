package config

import (
	"log/slog"
	"slices"
	"strings"
	"testing"
	"time"
)

func env(vars map[string]string) func(string) string {
	return func(key string) string { return vars[key] }
}

func TestLoadDefaults(t *testing.T) {
	cfg, err := Load(env(nil))
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}
	if cfg.Port != 8080 || cfg.Addr() != ":8080" || cfg.LogLevel != slog.LevelInfo ||
		cfg.ShutdownTimeout != 10*time.Second || len(cfg.AllowedOrigins) != 0 || cfg.StaticDir != "" {
		t.Errorf("defaults = %+v", cfg)
	}
}

func TestLoadReadsEveryVariable(t *testing.T) {
	cfg, err := Load(env(map[string]string{
		"PORT":                 "9090",
		"CORS_ALLOWED_ORIGINS": " https://calc.example , http://localhost:5173,,",
		"LOG_LEVEL":            "debug",
		"SHUTDOWN_TIMEOUT":     "3s",
		"STATIC_DIR":           "/app/public",
	}))
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}
	if cfg.Port != 9090 || cfg.LogLevel != slog.LevelDebug || cfg.ShutdownTimeout != 3*time.Second ||
		cfg.StaticDir != "/app/public" {
		t.Errorf("cfg = %+v", cfg)
	}
	if want := []string{"https://calc.example", "http://localhost:5173"}; !slices.Equal(cfg.AllowedOrigins, want) {
		t.Errorf("AllowedOrigins = %v, want %v", cfg.AllowedOrigins, want)
	}
}

func TestLoadAcceptsTheWildcardOrigin(t *testing.T) {
	cfg, err := Load(env(map[string]string{"CORS_ALLOWED_ORIGINS": "*"}))
	if err != nil || !slices.Equal(cfg.AllowedOrigins, []string{"*"}) {
		t.Errorf("cfg = %+v, err = %v", cfg, err)
	}
}

func TestLoadReportsEveryInvalidValue(t *testing.T) {
	_, err := Load(env(map[string]string{
		"PORT":                 "http",
		"CORS_ALLOWED_ORIGINS": "calc.example,https://ok.example/path",
		"LOG_LEVEL":            "loud",
		"SHUTDOWN_TIMEOUT":     "-1s",
	}))
	if err == nil {
		t.Fatal("Load() accepted invalid values")
	}
	for _, want := range []string{"PORT", `"calc.example"`, `"https://ok.example/path"`, "LOG_LEVEL", "SHUTDOWN_TIMEOUT"} {
		if !strings.Contains(err.Error(), want) {
			t.Errorf("error does not mention %s:\n%v", want, err)
		}
	}
}

func TestLoadRejectsAPortOutOfRange(t *testing.T) {
	if _, err := Load(env(map[string]string{"PORT": "70000"})); err == nil {
		t.Error("Load() accepted port 70000")
	}
}
