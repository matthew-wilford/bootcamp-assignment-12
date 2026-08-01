INSERT INTO favorite_songs (song_name, genre_name)
VALUES
  ('Wind Parade', 'Jazz'),
  ('Still Dreaming', 'Rap'),
  ('Candy Rain', 'R&B/Neo-Soul'),
  ('Evolution', 'House'),
  ('Last Last', 'Afrobeats'),
  ('Fuego en el 23', 'Salsa')
ON CONFLICT DO NOTHING;
