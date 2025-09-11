"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { MoreHorizontal, Reply, Edit, Trash } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createCommentAction, updateCommentAction, deleteCommentAction } from "@/app/(app)/entities/[id]/comments/actions";
import { TComment } from "@/lib/db/types";

interface CommentsProps {
  entityId: string;
  currentUserId: string;
}

interface CommentWithReplies extends TComment {
  replies?: CommentWithReplies[];
}

export function Comments({ entityId, currentUserId }: CommentsProps) {
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const queryClient = useQueryClient();

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["comments", entityId],
    queryFn: async () => {
      const response = await fetch(`/api/comments?entityId=${entityId}`);
      if (!response.ok) throw new Error("Failed to fetch comments");
      return response.json() as Promise<TComment[]>;
    },
  });

  const createMutation = useMutation({
    mutationFn: createCommentAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", entityId] });
      setNewComment("");
      setReplyTo(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateCommentAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", entityId] });
      setEditingId(null);
      setEditContent("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCommentAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", entityId] });
    },
  });

  const organizeComments = (comments: TComment[]): CommentWithReplies[] => {
    const commentMap = new Map<string, CommentWithReplies>();
    const topLevel: CommentWithReplies[] = [];

    // First pass: create map of all comments
    comments.forEach(comment => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    // Second pass: organize into tree structure
    comments.forEach(comment => {
      const commentWithReplies = commentMap.get(comment.id)!;
      if (comment.parent_id) {
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          parent.replies!.push(commentWithReplies);
        }
      } else {
        topLevel.push(commentWithReplies);
      }
    });

    return topLevel;
  };

  const handleSubmit = async (e: React.FormEvent, parentId?: string) => {
    e.preventDefault();
    const content = parentId ? (e.target as HTMLFormElement).replyContent.value : newComment;
    if (!content.trim()) return;

    await createMutation.mutateAsync({
      entityId,
      content: content.trim(),
      ...(parentId && { parentId }),
    });

    if (parentId) {
      (e.target as HTMLFormElement).reset();
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editContent.trim()) return;

    await updateMutation.mutateAsync({
      id: editingId,
      content: editContent.trim(),
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this comment?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const startEdit = (comment: TComment) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent("");
  };

  const renderComment = (comment: CommentWithReplies, depth = 0) => (
    <div key={comment.id} className={`${depth > 0 ? "ml-8 mt-4" : "mt-4"}`}>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
              </div>
            </div>
            {comment.author_id === currentUserId && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => startEdit(comment)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete(comment.id)}
                    className="text-destructive"
                  >
                    <Trash className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {editingId === comment.id ? (
            <form onSubmit={handleEdit} className="space-y-3">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-20"
              />
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={updateMutation.isPending}>
                  Save
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={cancelEdit}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
              >
                <Reply className="h-4 w-4 mr-2" />
                Reply
              </Button>
            </div>
          )}
          
          {replyTo === comment.id && (
            <form onSubmit={(e: React.FormEvent) => handleSubmit(e, comment.id)} className="mt-4 space-y-3">
              <Textarea
                name="replyContent"
                placeholder="Write a reply..."
                className="min-h-20"
              />
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={createMutation.isPending}>
                  Reply
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setReplyTo(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
      
      {comment.replies?.map(reply => renderComment(reply, depth + 1))}
    </div>
  );

  if (isLoading) {
    return <div className="text-center py-8">Loading comments...</div>;
  }

  const organizedComments = organizeComments(comments);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Comments ({comments.length})</h3>
        
        <form onSubmit={(e: React.FormEvent) => handleSubmit(e)} className="space-y-3">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="min-h-20"
          />
          <Button type="submit" disabled={createMutation.isPending || !newComment.trim()}>
            Post Comment
          </Button>
        </form>
      </div>

      <div>
        {organizedComments.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          organizedComments.map(comment => renderComment(comment))
        )}
      </div>
    </div>
  );
}