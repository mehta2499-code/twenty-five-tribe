-- =====================================================================
-- Security review: storage enforces the same size limits as the app, so
-- nobody can fill it with huge files by uploading around the app.
-- Videos in chats and Scenes: up to 50 MB. Profile/group photos: 10 MB.
-- =====================================================================
update storage.buckets set file_size_limit = 52428800 where id in ('media', 'snaps');
update storage.buckets set file_size_limit = 10485760 where id = 'avatars';
