export function withAuth<TArgs, TOut>(fn: (ctx: { userId: string }, args: TArgs) => Promise<TOut>) {
  return async (args: TArgs) => {
    const { getUser } = await import("@/lib/auth");
    const user = await getUser();
    if (!user) throw new Error("Unauthorized");
    return fn({ userId: user.id }, args);
  };
}