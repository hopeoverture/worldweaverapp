import Browse from "../_Browse";
export default async function Page({ params }: { params: { id: string; folderId: string } }) {
  return <Browse worldId={params.id} folderId={params.folderId} />;
}