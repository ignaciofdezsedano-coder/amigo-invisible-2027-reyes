-- Run after the Neon Data API is enabled, which creates the anonymous and authenticated roles.
revoke all on table public.games, public.players, public.settings from anonymous, authenticated;

grant usage on schema public to anonymous;

grant execute on function
  public.create_game(text, text, text[]),
  public.admin_status(text),
  public.delete_game(text),
  public.get_player(text),
  public.reveal(text)
to anonymous;
