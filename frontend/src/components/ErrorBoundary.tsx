import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: "40px 20px", 
          fontFamily: "sans-serif",
          maxWidth: "800px",
          margin: "0 auto",
          textAlign: "center"
        }}>
          <h1 style={{ color: "#ef4444", marginBottom: "20px" }}>
            Bir şeyler yanlış gitti
          </h1>
          <p style={{ marginBottom: "20px", color: "#6b7280" }}>
            Sayfa yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: "10px 20px",
              fontSize: "16px",
              fontWeight: "600",
              background: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Sayfayı Yenile
          </button>
          {process.env.NODE_ENV === "development" && this.state.error && (
            <details style={{ 
              marginTop: "20px", 
              padding: "15px",
              background: "#f5f5f5",
              borderRadius: "8px",
              textAlign: "left",
              whiteSpace: "pre-wrap",
              fontSize: "14px"
            }}>
              <summary style={{ cursor: "pointer", fontWeight: "600", marginBottom: "10px" }}>
                Hata Detayları
              </summary>
              <pre style={{ 
                overflow: "auto",
                margin: 0,
                color: "#dc2626"
              }}>
                {this.state.error.toString()}
                {this.state.error.stack && `\n\n${this.state.error.stack}`}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}




