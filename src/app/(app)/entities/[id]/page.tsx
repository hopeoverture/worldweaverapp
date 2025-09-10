type Props = { params: { id: string } };

export default async function EntityDetailPage({ params }: Props) {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Entity</h1>
      <p className="text-neutral-500">ID: <code>{params.id}</code></p>
      {/* Editor to come in Step 8/9 */}
    </section>
  );
}