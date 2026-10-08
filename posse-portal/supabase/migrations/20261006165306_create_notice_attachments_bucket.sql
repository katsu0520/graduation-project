insert into storage.buckets (id, name, public)                                                      
values ('notice-attachments', 'notice-attachments', false)                                          
on conflict (id) do nothing;                                                                        