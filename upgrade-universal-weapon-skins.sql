-- Run this ONCE in Supabase SQL Editor to add the new category.
-- Existing inventory items and security policies are preserved.
alter table public.items
  drop constraint if exists items_category_check;

alter table public.items
  add constraint items_category_check
  check (category in (
    'Weapon Skin',
    'Universal Weapon Skin',
    'Uniform',
    'Headgear',
    'Charm',
    'Operator',
    'Other'
  ));
