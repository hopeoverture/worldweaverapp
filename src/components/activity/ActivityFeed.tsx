"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Edit, 
  Trash, 
  RefreshCw, 
  MessageCircle,
  Plus,
  Activity as ActivityIcon
} from "lucide-react";
import { TActivity } from "@/lib/db/types";

interface ActivityFeedProps {
  entityId?: string;
  worldId?: string;
  title?: string;
}

const getActivityIcon = (action: string) => {
  switch (action) {
    case "entity.create":
      return <Plus className="h-4 w-4" />;
    case "entity.update":
      return <Edit className="h-4 w-4" />;
    case "entity.delete":
      return <Trash className="h-4 w-4" />;
    case "entity.restore":
      return <RefreshCw className="h-4 w-4" />;
    case "entity.delete_permanent":
      return <Trash className="h-4 w-4" />;
    case "comment.create":
      return <MessageCircle className="h-4 w-4" />;
    case "comment.update":
      return <Edit className="h-4 w-4" />;
    case "comment.delete":
      return <Trash className="h-4 w-4" />;
    default:
      return <ActivityIcon className="h-4 w-4" />;
  }
};

const getActivityColor = (action: string) => {
  switch (action) {
    case "entity.create":
    case "comment.create":
      return "bg-green-100 text-green-800";
    case "entity.update":
    case "comment.update":
      return "bg-blue-100 text-blue-800";
    case "entity.delete":
    case "comment.delete":
    case "entity.delete_permanent":
      return "bg-red-100 text-red-800";
    case "entity.restore":
      return "bg-yellow-100 text-yellow-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const formatActionText = (activity: TActivity) => {
  const metadata = activity.metadata as Record<string, unknown>;
  const entityTitle = metadata?.title || "Unknown Entity";
  
  switch (activity.action) {
    case "entity.create":
      return `created entity "${entityTitle}"`;
    case "entity.update":
      return `updated entity "${entityTitle}"`;
    case "entity.delete":
      return `deleted entity "${entityTitle}"`;
    case "entity.restore":
      return `restored entity "${entityTitle}"`;
    case "entity.delete_permanent":
      return `permanently deleted entity "${entityTitle}"`;
    case "comment.create":
      return `commented on entity "${entityTitle}"`;
    case "comment.update":
      return `updated a comment on entity "${entityTitle}"`;
    case "comment.delete":
      return `deleted a comment on entity "${entityTitle}"`;
    default:
      return `performed action "${activity.action}"`;
  }
};

export function ActivityFeed({ entityId, worldId, title = "Activity" }: ActivityFeedProps) {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ["activity", entityId || worldId],
    queryFn: async () => {
      const params = entityId ? `entityId=${entityId}` : `worldId=${worldId}`;
      const response = await fetch(`/api/activity?${params}`);
      if (!response.ok) throw new Error("Failed to fetch activity");
      return response.json() as Promise<TActivity[]>;
    },
    enabled: !!(entityId || worldId),
  });

  if (isLoading) {
    return <div className="text-center py-8">Loading activity...</div>;
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <ActivityIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No activity to show yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      
      <div className="space-y-3">
        {activities.map((activity) => (
          <Card key={activity.id} className="p-4">
            <CardContent className="p-0">
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge 
                      variant="secondary" 
                      className={`${getActivityColor(activity.action)} text-xs`}
                    >
                      <span className="mr-1">{getActivityIcon(activity.action)}</span>
                      {activity.action}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  
                  <p className="text-sm text-foreground">
                    {formatActionText(activity)}
                  </p>
                  
                  {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      {activity.entity_id && (
                        <span>Entity ID: {activity.entity_id}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}