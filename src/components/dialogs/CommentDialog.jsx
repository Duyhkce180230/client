// src/components/dialogs/CommentDialog.jsx
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Divider,
  IconButton,
  Stack,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import commentService from "../../services/commentService";

export default function CommentDialog({ open, onClose, testResultId, testOrderId, currentUser }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && testResultId) {
      fetchComments();
    }
  }, [open, testResultId]);

  const fetchComments = async () => {
    try {
      const res = await commentService.getByTestResult(testResultId);
      setComments(res.data?.data || []);
    } catch (err) {
      console.error("Failed to load comments", err);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    setLoading(true);
    try {
      await commentService.addComment({
        testResultId,
        testOrderId,
        commentText: newComment,
        createdBy: currentUser || "User",
      });
      setNewComment("");
      fetchComments();
    } catch (err) {
      alert("Failed to add comment");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (commentId) => {
    if (!editText.trim()) return;
    setLoading(true);
    try {
      await commentService.modifyComment(commentId, {
        commentText: editText,
        modifiedBy: currentUser || "User",
      });
      setEditingId(null);
      setEditText("");
      fetchComments();
    } catch (err) {
      alert("Failed to edit comment");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    setLoading(true);
    try {
      await commentService.deleteComment(commentId, currentUser || "User");
      fetchComments();
    } catch (err) {
      alert("Failed to delete comment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6">Comments</Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Existing Comments */}
        <Box sx={{ mb: 3, maxHeight: 300, overflowY: "auto" }}>
          {comments.length === 0 ? (
            <Typography color="text.secondary" align="center" sx={{ py: 2 }}>
              No comments yet
            </Typography>
          ) : (
            comments.map((c) => (
              <Box key={c.id} sx={{ mb: 2, p: 2, bgcolor: "#f5f5f5", borderRadius: 2 }}>
                {editingId === c.id ? (
                  <Box>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      sx={{ mb: 1 }}
                    />
                    <Stack direction="row" spacing={1}>
                      <Button size="small" variant="contained" onClick={() => handleEdit(c.id)}>
                        Save
                      </Button>
                      <Button size="small" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </Stack>
                  </Box>
                ) : (
                  <>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      {c.commentText}
                    </Typography>
                    <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center">
                      <Box>
                        <Chip label={c.createdBy} size="small" sx={{ mr: 1 }} />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(c.createdAt).toLocaleString()}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={0.5}>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setEditingId(c.id);
                            setEditText(c.commentText);
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(c.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Stack>
                  </>
                )}
              </Box>
            ))
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Add New Comment */}
        <Typography variant="subtitle1" gutterBottom>
          Add Comment
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={3}
          placeholder="Write your comment here..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          sx={{ mb: 2 }}
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" onClick={handleAddComment} disabled={loading || !newComment.trim()}>
          Add Comment
        </Button>
      </DialogActions>
    </Dialog>
  );
}