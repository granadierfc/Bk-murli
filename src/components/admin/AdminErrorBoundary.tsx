import { Component, ReactNode } from "react";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  message: string;
};

class AdminErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message,
    };
  }

  componentDidCatch(error: Error) {
    console.error("Admin render error", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="admin-shell-card rounded-[28px] p-6">
          <p className="text-sm font-ui font-semibold text-foreground">Admin page hit a render error.</p>
          <p className="mt-2 text-sm font-reading text-muted-foreground">
            {this.state.message || "An unexpected client-side error occurred."}
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default AdminErrorBoundary;
