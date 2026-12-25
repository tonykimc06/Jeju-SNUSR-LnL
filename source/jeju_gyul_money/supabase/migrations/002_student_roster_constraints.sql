alter table public.students
  add column if not exists letter_group text;

alter table public.students
  drop constraint if exists students_group_number_check,
  drop constraint if exists students_student_number_check,
  drop constraint if exists students_letter_group_check,
  drop constraint if exists students_class_number_student_number_name_key,
  drop constraint if exists students_class_number_student_number_key;

with ranked as (
  select
    id,
    row_number() over (partition by class_number order by student_number) as class_rank
  from public.students
)
update public.students students
set
  group_number = floor((ranked.class_rank - 1) / 6.0)::integer + 1,
  letter_group = chr(65 + floor((ranked.class_rank - 1) / 4.0)::integer)
from ranked
where ranked.id = students.id;

alter table public.students
  add constraint students_group_number_check check (group_number between 1 and 4),
  add constraint students_student_number_check check (student_number between 1 and 25),
  add constraint students_letter_group_check check (letter_group in ('A', 'B', 'C', 'D', 'E', 'F')),
  add constraint students_class_number_student_number_key unique (class_number, student_number);
