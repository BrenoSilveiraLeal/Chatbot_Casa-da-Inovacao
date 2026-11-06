package main

import (
 "context"
 "embed"
 "fmt"
 "io/fs"
 "log"
 "net"
 "net/http"
 "os"
 "os/exec"
 "runtime"
 "time"
)

//go:embed web/*
var bundled embed.FS

func main() {
 files, err := fs.Sub(bundled, "web")
 if err != nil { log.Fatal(err) }
 mux := http.NewServeMux()
 mux.Handle("/", http.FileServer(http.FS(files)))
 server := &http.Server{Handler: mux, ReadHeaderTimeout: 5 * time.Second}
 listener, err := net.Listen("tcp", "127.0.0.1:0")
 if err != nil { log.Fatal(err) }
 url := fmt.Sprintf("http://127.0.0.1:%d/", listener.Addr().(*net.TCPAddr).Port)
 go func() { _ = server.Serve(listener) }()
 fmt.Println("Casa da Inovacao - Central de Comunicados")
 fmt.Println("O dashboard esta aberto no navegador: " + url)
 fmt.Println("Feche esta janela para encerrar o aplicativo.")
 var cmd *exec.Cmd
 switch runtime.GOOS {
 case "windows": cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
 case "darwin": cmd = exec.Command("open", url)
 default: cmd = exec.Command("xdg-open", url)
 }
 if err := cmd.Start(); err != nil { fmt.Println("Abra o link acima no navegador.") }
 // Para evitar processos esquecidos, fecha automaticamente apos duas horas.
 <-time.After(2 * time.Hour)
 _ = server.Shutdown(context.Background())
 os.Exit(0)
}
