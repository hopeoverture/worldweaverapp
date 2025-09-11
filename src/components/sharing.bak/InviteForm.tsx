"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { TUserRole } from "@/lib/db/types";
import { RoleSelect } from "@/components/ui/role-select";
import { useState } from "react";

const InviteSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  role: z.enum(["owner", "editor", "viewer"]),
});

export type InviteFormValues = z.infer<typeof InviteSchema>;

interface InviteFormProps {
  onSubmit: (values: InviteFormValues) => Promise<void>;
  allowedRoles?: TUserRole[];
  className?: string;
}

export function InviteForm({ 
  onSubmit, 
  allowedRoles = ["editor", "viewer"],
  className 
}: InviteFormProps) {
  const [selectedRole, setSelectedRole] = useState<TUserRole>("viewer");
  
  const { 
    register, 
    handleSubmit, 
    reset,
    setValue,
    formState: { errors, isSubmitting } 
  } = useForm<InviteFormValues>({
    resolver: zodResolver(InviteSchema),
    defaultValues: { 
      email: "",
      role: "viewer" 
    },
  });

  const handleFormSubmit = async (values: InviteFormValues) => {
    setValue("role", selectedRole);
    await onSubmit({ ...values, role: selectedRole });
    reset();
    setSelectedRole("viewer");
  };

  return (
    <div className={className}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email address
            </label>
            <input
              type="email"
              placeholder="user@example.com"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <RoleSelect
              value={selectedRole}
              onChange={setSelectedRole}
              allowedRoles={allowedRoles}
              className="w-32"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Sending..." : "Send Invitation"}
          </button>
        </div>
      </form>
    </div>
  );
}