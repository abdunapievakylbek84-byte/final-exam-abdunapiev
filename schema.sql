-- Run this in Supabase: SQL Editor -> New query -> Run

create table if not exists questions (
  id bigint generated always as identity primary key,
  question text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_index smallint not null check (correct_index between 0 and 3)
);

create table if not exists scores (
  id bigint generated always as identity primary key,
  nickname text not null check (char_length(nickname) between 2 and 20),
  score int not null check (score between 0 and 100),
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table questions enable row level security;
alter table scores enable row level security;

create policy "anyone can read questions" on questions for select to anon using (true);
create policy "anyone can read scores" on scores for select to anon using (true);
create policy "anyone can add a score" on scores for insert to anon with check (true);

-- 14 questions about Kyrgyzstan (correct_index: 0=A, 1=B, 2=C, 3=D)
insert into questions (question, option_a, option_b, option_c, option_d, correct_index) values
('What is the capital of Kyrgyzstan?', 'Osh', 'Bishkek', 'Karakol', 'Jalal-Abad', 1),
('What is the largest lake in Kyrgyzstan?', 'Song-Kol', 'Sary-Chelek', 'Issyk-Kul', 'Chatyr-Kol', 2),
('What is the highest peak of Kyrgyzstan?', 'Jengish Chokusu', 'Khan Tengri', 'Manas Peak', 'Alamedin Peak', 0),
('In which year did Kyrgyzstan become independent?', '1985', '1989', '1991', '1996', 2),
('What is the currency of Kyrgyzstan?', 'Tenge', 'Som', 'Somoni', 'Manat', 1),
('Which epic is the most famous work of Kyrgyz oral tradition?', 'Manas', 'Alpamysh', 'Kozu-Korpesh', 'Semetei', 0),
('What is the traditional Kyrgyz dwelling called?', 'Hut', 'Igloo', 'Yurt (boz uy)', 'Pagoda', 2),
('What is a shyrdak?', 'A felt carpet', 'A national hat', 'A musical instrument', 'A horse game', 0),
('Which drink is made from fermented mare''s milk?', 'Ayran', 'Boza', 'Kymyz', 'Kefir', 2),
('Which traditional instrument has three strings?', 'Dombra', 'Komuz', 'Rubab', 'Dutar', 1),
('Which mountain system covers most of Kyrgyzstan?', 'Altai', 'Ural', 'Tian Shan', 'Caucasus', 2),
('Which country does NOT border Kyrgyzstan?', 'Kazakhstan', 'China', 'Tajikistan', 'Turkmenistan', 3),
('What is shown in the center of the Kyrgyz flag?', 'A star', 'A sun with a tunduk', 'A crescent', 'An eagle', 1),
('Which city is often called the "southern capital"?', 'Naryn', 'Talas', 'Osh', 'Batken', 2);
