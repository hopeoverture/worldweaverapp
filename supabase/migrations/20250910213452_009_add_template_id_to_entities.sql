alter table public.entities
  add column if not exists template_id uuid
  references public.templates(id) on delete set null;

-- Optional helper index for queries by template
create index if not exists entities_template_idx on public.entities (template_id);