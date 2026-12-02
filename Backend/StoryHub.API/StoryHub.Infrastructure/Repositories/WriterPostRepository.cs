using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Infrastructure.Repositories
{
    public class WriterPostRepository : IWriterPostRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public WriterPostRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<int> CreateWriterPostAsync(
            int userId,
            CreateWriterPostRequest request)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
                INSERT INTO WriterPost
                (
                    UserId,
                    StoryTypeId,
                    StoryTitle,
                    ThumbnailUrl,
                    StoryOneLine,
                    StorySummary,
                    CreatedAt
                )
                OUTPUT INSERTED.StoryId
                VALUES
                (
                    @UserId,
                    @StoryTypeId,
                    @StoryTitle,
                    @ThumbnailUrl,
                    @StoryOneLine,
                    @StorySummary,
                    GETDATE()
                )
                """;

            var storyId = await connection.ExecuteScalarAsync<int>(
                sql,
                new
                {
                    UserId = userId,
                    request.StoryTypeId,
                    request.StoryTitle,
                    ThumbnailUrl = request.StoryThumbnailUrl,
                    request.StoryOneLine,
                    request.StorySummary
                });

            const string genreSql = """
                INSERT INTO WriterPostGenre
                (
                    StoryId,
                    GenreId
                )
                VALUES
                (
                    @StoryId,
                    @GenreId
                )
                """;

            foreach (var genreId in request.GenreIds)
            {
                await connection.ExecuteAsync(
                    genreSql,
                    new
                    {
                        StoryId = storyId,
                        GenreId = genreId
                    });
            }

            return storyId;
        }

        public async Task<IEnumerable<WriterPostResponse>> GetAllWriterPostsAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
        SELECT
            wp.StoryId,
            wp.UserId,
            u.UserName,
            wp.StoryTypeId,
            st.StoryTypeName,
            wp.StoryTitle,
            wp.ThumbnailUrl,
            wp.StoryOneLine,
            wp.StorySummary,
            wp.CreatedAt,
            g.GenreName
        FROM WriterPost wp
        INNER JOIN Users u
            ON wp.UserId = u.UserId
        INNER JOIN StoryTypes st
            ON wp.StoryTypeId = st.StoryTypeId
        LEFT JOIN WriterPostGenre wpg
            ON wp.StoryId = wpg.StoryId
        LEFT JOIN Genres g
            ON wpg.GenreId = g.GenreId
        ORDER BY wp.CreatedAt DESC
        """;

            var posts = await connection.QueryAsync<
                WriterPostResponse,
                string,
                WriterPostResponse>(
                sql,
                (post, genreName) =>
                {
                    if (!string.IsNullOrEmpty(genreName))
                    {
                        post.Genres.Add(genreName);
                    }

                    return post;
                },
                splitOn: "GenreName");

            var result = posts
                .GroupBy(x => x.StoryId)
                .Select(group =>
                {
                    var post = group.First();

                    post.Genres = group
                        .SelectMany(x => x.Genres)
                        .Distinct()
                        .ToList();

                    return post;
                });

            return result;
        }
        public async Task<WriterPostResponse?> GetWriterPostByIdAsync(
            int storyId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
                SELECT
                    wp.StoryId,
                    wp.UserId,
                    u.UserName,
                    wp.StoryTypeId,
                    st.StoryTypeName,
                    wp.StoryTitle,
                    wp.ThumbnailUrl,
                    wp.StoryOneLine,
                    wp.StorySummary,
                    wp.CreatedAt,
                    g.GenreName
                FROM WriterPost wp
                INNER JOIN Users u
                    ON wp.UserId = u.UserId
                INNER JOIN StoryTypes st
                    ON wp.StoryTypeId = st.StoryTypeId
                LEFT JOIN WriterPostGenre wpg
                    ON wp.StoryId = wpg.StoryId
                LEFT JOIN Genres g
                    ON wpg.GenreId = g.GenreId
                WHERE wp.StoryId = @StoryId
                """;

            var posts = await connection.QueryAsync<
                WriterPostResponse,
                string,
                WriterPostResponse>(
                sql,
                (post, genreName) =>
                {
                    if (!string.IsNullOrEmpty(genreName))
                    {
                        post.Genres.Add(genreName);
                    }

                    return post;
                },
                new
                {
                    StoryId = storyId
                },
                splitOn: "GenreName");

            var result = posts.FirstOrDefault();

            if (result == null)
            {
                return null;
            }

            result.Genres = posts
                .Where(x => x.Genres.Count > 0)
                .SelectMany(x => x.Genres)
                .Distinct()
                .ToList();

            return result;
        }

        public async Task<bool> UpdateWriterPostAsync(
            int storyId,
            int userId,
            UpdateWriterPostRequest request)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string storySql = """
                UPDATE WriterPost
                SET
                    StoryTypeId = @StoryTypeId,
                    StoryTitle = @StoryTitle,
                    ThumbnailUrl = @ThumbnailUrl,
                    StoryOneLine = @StoryOneLine,
                    StorySummary = @StorySummary,
                    UpdatedAt = GETDATE()
                WHERE StoryId = @StoryId
                  AND UserId = @UserId
                """;

            var rowsAffected = await connection.ExecuteAsync(
                storySql,
                new
                {
                    StoryId = storyId,
                    UserId = userId,
                    request.StoryTypeId,
                    request.StoryTitle,
                    ThumbnailUrl = request.StoryThumbnailUrl,
                    request.StoryOneLine,
                    request.StorySummary
                });

            if (rowsAffected == 0)
            {
                return false;
            }

            const string deleteGenreSql = """
                DELETE FROM WriterPostGenre
                WHERE StoryId = @StoryId
                """;

            await connection.ExecuteAsync(
                deleteGenreSql,
                new
                {
                    StoryId = storyId
                });

            const string genreSql = """
                INSERT INTO WriterPostGenre
                (
                    StoryId,
                    GenreId
                )
                VALUES
                (
                    @StoryId,
                    @GenreId
                )
                """;

            foreach (var genreId in request.GenreIds)
            {
                await connection.ExecuteAsync(
                    genreSql,
                    new
                    {
                        StoryId = storyId,
                        GenreId = genreId
                    });
            }

            return true;
        }

        public async Task<bool> DeleteWriterPostAsync(
            int storyId,
            int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string deleteGenreSql = """
                DELETE FROM WriterPostGenre
                WHERE StoryId = @StoryId
                AND StoryId IN
                (
                    SELECT StoryId
                    FROM WriterPost
                    WHERE StoryId = @StoryId
                    AND UserId = @UserId
                )
                """;

            await connection.ExecuteAsync(
                deleteGenreSql,
                new
                {
                    StoryId = storyId,
                    UserId = userId
                });

            const string deleteStorySql = """
                DELETE FROM WriterPost
                WHERE StoryId = @StoryId
                AND UserId = @UserId
                """;

            var rowsAffected = await connection.ExecuteAsync(
                deleteStorySql,
                new
                {
                    StoryId = storyId,
                    UserId = userId
                });

            return rowsAffected > 0;
        }

        public async Task<bool> LikeWriterPostAsync(
            int storyId,
            int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string checkSql = """
                SELECT COUNT(*)
                FROM StoryLikes
                WHERE StoryId = @StoryId
                  AND UserId = @UserId
                """;

            var exists = await connection.ExecuteScalarAsync<int>(
                checkSql,
                new
                {
                    StoryId = storyId,
                    UserId = userId
                });

            if (exists > 0)
            {
                const string deleteSql = """
                    DELETE FROM StoryLikes
                    WHERE StoryId = @StoryId
                      AND UserId = @UserId
                    """;

                await connection.ExecuteAsync(
                    deleteSql,
                    new
                    {
                        StoryId = storyId,
                        UserId = userId
                    });

                return false;
            }

            const string insertSql = """
                INSERT INTO StoryLikes
                (
                    StoryId,
                    UserId,
                    CreatedAt
                )
                VALUES
                (
                    @StoryId,
                    @UserId,
                    GETDATE()
                )
                """;

            await connection.ExecuteAsync(
                insertSql,
                new
                {
                    StoryId = storyId,
                    UserId = userId
                });

            return true;
        }

        public async Task<int> GetLikeCountAsync(int storyId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
                SELECT COUNT(*)
                FROM StoryLikes
                WHERE StoryId = @StoryId
                """;

            return await connection.ExecuteScalarAsync<int>(
                sql,
                new
                {
                    StoryId = storyId
                });
        }

        public async Task<int> AddCommentAsync(
            int storyId,
            int userId,
            CreateCommentRequest request)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
                INSERT INTO Comments
                (
                    StoryId,
                    UserId,
                    Comment,
                    CreatedAt
                )
                OUTPUT INSERTED.CommentId
                VALUES
                (
                    @StoryId,
                    @UserId,
                    @Comment,
                    GETDATE()
                )
                """;

            return await connection.ExecuteScalarAsync<int>(
                sql,
                new
                {
                    StoryId = storyId,
                    UserId = userId,
                    request.Comment
                });
        }

        public async Task<IEnumerable<CommentResponse>> GetCommentsAsync(
            int storyId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
                SELECT
                    c.CommentId,
                    c.StoryId,
                    c.UserId,
                    u.UserName,
                    u.ProfileImgUrl,
                    c.Comment,
                    c.CreatedAt,
                    c.UpdatedAt
                FROM Comments c
                INNER JOIN Users u
                    ON c.UserId = u.UserId
                WHERE c.StoryId = @StoryId
                ORDER BY c.CreatedAt DESC
                """;

            return await connection.QueryAsync<CommentResponse>(
                sql,
                new
                {
                    StoryId = storyId
                });
        }

        public async Task<bool> UpdateCommentAsync(
            int commentId,
            int userId,
            string comment)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
                UPDATE Comments
                SET
                    Comment = @Comment,
                    UpdatedAt = GETDATE()
                WHERE CommentId = @CommentId
                AND UserId = @UserId
                """;

            var rowsAffected = await connection.ExecuteAsync(
                sql,
                new
                {
                    CommentId = commentId,
                    UserId = userId,
                    Comment = comment
                });

            return rowsAffected > 0;
        }

        public async Task<bool> DeleteCommentAsync(
            int commentId,
            int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
                DELETE FROM Comments
                WHERE CommentId = @CommentId
                AND UserId = @UserId
                """;

            var rowsAffected = await connection.ExecuteAsync(
                sql,
                new
                {
                    CommentId = commentId,
                    UserId = userId
                });

            return rowsAffected > 0;
        }
        public async Task<IEnumerable<WriterPostResponse>> GetWriterPostsByUserIdAsync(int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            const string sql = """
        SELECT
            wp.StoryId,
            wp.UserId,
            u.UserName,
            wp.StoryTypeId,
            st.StoryTypeName,
            wp.StoryTitle,
            wp.ThumbnailUrl,
            wp.StoryOneLine,
            wp.StorySummary,
            wp.CreatedAt,
            g.GenreName
        FROM WriterPost wp
        INNER JOIN Users u
            ON wp.UserId = u.UserId
        INNER JOIN StoryTypes st
            ON wp.StoryTypeId = st.StoryTypeId
        LEFT JOIN WriterPostGenre wpg
            ON wp.StoryId = wpg.StoryId
        LEFT JOIN Genres g
            ON wpg.GenreId = g.GenreId
        WHERE wp.UserId = @UserId
        ORDER BY wp.CreatedAt DESC
        """;

            var posts = await connection.QueryAsync<
                WriterPostResponse,
                string,
                WriterPostResponse>(
                sql,
                (post, genreName) =>
                {
                    if (!string.IsNullOrEmpty(genreName))
                    {
                        post.Genres.Add(genreName);
                    }

                    return post;
                },
                new { UserId = userId },
                splitOn: "GenreName");

            var result = posts
                .GroupBy(x => x.StoryId)
                .Select(group =>
                {
                    var post = group.First();

                    post.Genres = group
                        .SelectMany(x => x.Genres)
                        .Distinct()
                        .ToList();

                    return post;
                });

            return result;
        }
    }
}