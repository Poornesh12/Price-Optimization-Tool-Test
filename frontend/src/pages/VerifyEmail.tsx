import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Container,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Email as EmailIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import { authAPI } from "../services/api";

const VerifyEmail: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(5);
  
  // Resend dialog states
  const [resendDialogOpen, setResendDialogOpen] = useState(false);
  const [resendEmail, setResendEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState("");
  const [resendError, setResendError] = useState("");

  useEffect(() => {
    if (token) {
      verifyEmail();
    } else {
      setError("Invalid verification link");
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (success && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (success && countdown === 0) {
      navigate("/login");
    }
  }, [success, countdown, navigate]);

  const verifyEmail = async () => {
    try {
      setLoading(true);
      await authAPI.verifyEmail(token!);
      setSuccess(true);
      setError("");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Verification failed. The link may be invalid or expired."
      );
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!resendEmail) {
      setResendError("Please enter your email address");
      return;
    }

    setResendLoading(true);
    setResendError("");
    setResendSuccess("");

    try {
      await authAPI.resendVerification(resendEmail);
      setResendSuccess("Verification email sent! Please check your inbox.");
      setTimeout(() => {
        setResendDialogOpen(false);
        setResendEmail("");
        setResendSuccess("");
      }, 3000);
    } catch (err: any) {
      setResendError(
        err.response?.data?.detail || "Failed to send verification email"
      );
    } finally {
      setResendLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <Container maxWidth="sm">
          <Card elevation={8}>
            <CardContent sx={{ p: 4, textAlign: "center" }}>
              <CircularProgress size={60} sx={{ mb: 3 }} />
              <Typography variant="h5" gutterBottom>
                Verifying Your Email...
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please wait while we verify your email address
              </Typography>
            </CardContent>
          </Card>
        </Container>
      </Box>
    );
  }

  if (success) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <Container maxWidth="sm">
          <Card elevation={8}>
            <CardContent sx={{ p: 4, textAlign: "center" }}>
              <CheckCircleIcon
                sx={{ fontSize: 80, color: "success.main", mb: 2 }}
              />
              <Typography variant="h4" gutterBottom fontWeight="bold">
                Email Verified!
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Your email has been successfully verified. You can now log in to
                your account.
              </Typography>
              <Alert severity="success" sx={{ mb: 3 }}>
                Redirecting to login in {countdown} seconds...
              </Alert>
              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate("/login")}
                sx={{ py: 1.5 }}
              >
                Go to Login Now
              </Button>
            </CardContent>
          </Card>
        </Container>
      </Box>
    );
  }

  return (
    <>
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <Container maxWidth="sm">
          <Card elevation={8}>
            <CardContent sx={{ p: 4, textAlign: "center" }}>
              <ErrorIcon sx={{ fontSize: 80, color: "error.main", mb: 2 }} />
              <Typography variant="h4" gutterBottom fontWeight="bold">
                Verification Failed
              </Typography>
              <Alert severity="error" sx={{ mb: 3, textAlign: "left" }}>
                {error}
              </Alert>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                The verification link may be invalid or expired. Please try
                requesting a new verification email.
              </Typography>
              <Box sx={{ display: "flex", gap: 2, flexDirection: "column" }}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<SendIcon />}
                  onClick={() => setResendDialogOpen(true)}
                  sx={{ py: 1.5 }}
                >
                  Resend Verification Email
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => navigate("/login")}
                  sx={{ py: 1.5 }}
                >
                  Go to Login
                </Button>
                <Button
                  variant="text"
                  fullWidth
                  startIcon={<EmailIcon />}
                  onClick={() => navigate("/signup")}
                  sx={{ py: 1.5 }}
                >
                  Sign Up Again
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Container>
      </Box>

      {/* Resend Verification Dialog */}
      <Dialog
        open={resendDialogOpen}
        onClose={() => !resendLoading && setResendDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Resend Verification Email</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter your email address and we'll send you a new verification link.
          </Typography>

          {resendError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {resendError}
            </Alert>
          )}

          {resendSuccess && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {resendSuccess}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={resendEmail}
            onChange={(e) => setResendEmail(e.target.value)}
            disabled={resendLoading}
            autoFocus
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => {
              setResendDialogOpen(false);
              setResendEmail("");
              setResendError("");
              setResendSuccess("");
            }}
            disabled={resendLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleResendEmail}
            variant="contained"
            disabled={resendLoading}
            startIcon={resendLoading ? <CircularProgress size={20} /> : <SendIcon />}
          >
            {resendLoading ? "Sending..." : "Send Email"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default VerifyEmail;
