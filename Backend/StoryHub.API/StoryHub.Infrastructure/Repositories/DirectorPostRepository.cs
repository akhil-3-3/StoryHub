using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace Storyhub.Infrastructure.Repositories
{
    public class DirectorPostRepository : IDirectorPostRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public DirectorPostRepository(
            DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<int> CreateDirectorPostAsync(
            int userId,
            CreateDirectorPostRequest request)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string postSql = """
                INSERT INTO DirectorPost
                (
                    UserId,
                    StoryTypeId,
                    Description,
                    CreatedAt
                )
                VALUES
                (
                    @UserId,
                    @StoryTypeId,
                    @Description,
                    GETDATE()
                );

                SELECT CAST(SCOPE_IDENTITY() AS INT);
                """;

            var directorPostId =
                await connection.ExecuteScalarAsync<int>(
                    postSql,
                    new
                    {
                        UserId = userId,
                        request.StoryTypeId,
                        request.Description
                    });

            foreach (var genreId in request.GenreIds.Distinct())
            {
                const string genreSql = """
                    INSERT INTO DirectorPostGenre
                    (
                        DirectorPostId,
                        GenreId
                    )
                    VALUES
                    (
                        @DirectorPostId,
                        @GenreId
                    );
                    """;

                await connection.ExecuteAsync(
                    genreSql,
                    new
                    {
                        DirectorPostId = directorPostId,
                        GenreId = genreId
                    });
            }

            return directorPostId;
        }

        public async Task<IEnumerable<DirectorPostResponse>>
            GetAllDirectorPostsAsync()
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string sql = """
                SELECT
                    dp.DirectorPostId,
                    dp.UserId,
                    u.UserName,
                    u.ProfileImgUrl,
                    dp.StoryTypeId,
                    st.StoryTypeName,
                    dp.Description,
                    dp.CreatedAt,
                    g.GenreName
                FROM DirectorPost dp
                INNER JOIN Users u
                    ON dp.UserId = u.UserId
                INNER JOIN StoryTypes st
                    ON dp.StoryTypeId = st.StoryTypeId
                LEFT JOIN DirectorPostGenre dpg
                    ON dp.DirectorPostId = dpg.DirectorPostId
                LEFT JOIN Genres g
                    ON dpg.GenreId = g.GenreId
                ORDER BY dp.CreatedAt DESC
                """;

            var posts = await connection.QueryAsync<
                DirectorPostResponse,
                string,
                DirectorPostResponse>(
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

            return posts
                .GroupBy(x => x.DirectorPostId)
                .Select(group =>
                {
                    var post = group.First();

                    post.Genres = group
                        .SelectMany(x => x.Genres)
                        .Distinct()
                        .ToList();

                    return post;
                });
        }

        public async Task<DirectorPostResponse?>
            GetDirectorPostByIdAsync(
                int directorPostId)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string sql = """
                SELECT
                    dp.DirectorPostId,
                    dp.UserId,
                    u.UserName,
                    u.ProfileImgUrl,
                    dp.StoryTypeId,
                    st.StoryTypeName,
                    dp.Description,
                    dp.CreatedAt,
                    g.GenreName
                FROM DirectorPost dp
                INNER JOIN Users u
                    ON dp.UserId = u.UserId
                INNER JOIN StoryTypes st
                    ON dp.StoryTypeId = st.StoryTypeId
                LEFT JOIN DirectorPostGenre dpg
                    ON dp.DirectorPostId = dpg.DirectorPostId
                LEFT JOIN Genres g
                    ON dpg.GenreId = g.GenreId
                WHERE dp.DirectorPostId = @DirectorPostId
                """;

            var posts = await connection.QueryAsync<
                DirectorPostResponse,
                string,
                DirectorPostResponse>(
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
                    DirectorPostId = directorPostId
                },
                splitOn: "GenreName");

            return posts
                .GroupBy(x => x.DirectorPostId)
                .Select(group =>
                {
                    var post = group.First();

                    post.Genres = group
                        .SelectMany(x => x.Genres)
                        .Distinct()
                        .ToList();

                    return post;
                })
                .FirstOrDefault();
        }

        public async Task<IEnumerable<DirectorPostResponse>>
            GetDirectorPostsByUserAsync(
                int userId)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string sql = """
                SELECT
                    dp.DirectorPostId,
                    dp.UserId,
                    u.UserName,
                    u.ProfileImgUrl,
                    dp.StoryTypeId,
                    st.StoryTypeName,
                    dp.Description,
                    dp.CreatedAt,
                    g.GenreName
                FROM DirectorPost dp
                INNER JOIN Users u
                    ON dp.UserId = u.UserId
                INNER JOIN StoryTypes st
                    ON dp.StoryTypeId = st.StoryTypeId
                LEFT JOIN DirectorPostGenre dpg
                    ON dp.DirectorPostId = dpg.DirectorPostId
                LEFT JOIN Genres g
                    ON dpg.GenreId = g.GenreId
                WHERE dp.UserId = @UserId
                ORDER BY dp.CreatedAt DESC
                """;

            var posts = await connection.QueryAsync<
                DirectorPostResponse,
                string,
                DirectorPostResponse>(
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
                    UserId = userId
                },
                splitOn: "GenreName");

            return posts
                .GroupBy(x => x.DirectorPostId)
                .Select(group =>
                {
                    var post = group.First();

                    post.Genres = group
                        .SelectMany(x => x.Genres)
                        .Distinct()
                        .ToList();

                    return post;
                });
        }

        public async Task<bool> UpdateDirectorPostAsync(
            int directorPostId,
            int userId,
            CreateDirectorPostRequest request)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string checkSql = """
                SELECT COUNT(1)
                FROM DirectorPost
                WHERE DirectorPostId = @DirectorPostId
                AND UserId = @UserId
                """;

            var exists =
                await connection.ExecuteScalarAsync<int>(
                    checkSql,
                    new
                    {
                        DirectorPostId = directorPostId,
                        UserId = userId
                    });

            if (exists == 0)
                return false;

            const string updateSql = """
                UPDATE DirectorPost
                SET
                    StoryTypeId = @StoryTypeId,
                    Description = @Description,
                    UpdatedAt = GETDATE()
                WHERE DirectorPostId = @DirectorPostId
                AND UserId = @UserId
                """;

            await connection.ExecuteAsync(
                updateSql,
                new
                {
                    DirectorPostId = directorPostId,
                    UserId = userId,
                    request.StoryTypeId,
                    request.Description
                });

            const string deleteGenresSql = """
                DELETE FROM DirectorPostGenre
                WHERE DirectorPostId = @DirectorPostId
                """;

            await connection.ExecuteAsync(
                deleteGenresSql,
                new
                {
                    DirectorPostId = directorPostId
                });

            foreach (var genreId in request.GenreIds.Distinct())
            {
                const string insertGenreSql = """
                    INSERT INTO DirectorPostGenre
                    (
                        DirectorPostId,
                        GenreId
                    )
                    VALUES
                    (
                        @DirectorPostId,
                        @GenreId
                    )
                    """;

                await connection.ExecuteAsync(
                    insertGenreSql,
                    new
                    {
                        DirectorPostId = directorPostId,
                        GenreId = genreId
                    });
            }

            return true;
        }

        public async Task<bool> DeleteDirectorPostAsync(
            int directorPostId,
            int userId)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string deleteGenresSql = """
                DELETE FROM DirectorPostGenre
                WHERE DirectorPostId = @DirectorPostId
                AND EXISTS
                (
                    SELECT 1
                    FROM DirectorPost
                    WHERE DirectorPostId = @DirectorPostId
                    AND UserId = @UserId
                )
                """;

            await connection.ExecuteAsync(
                deleteGenresSql,
                new
                {
                    DirectorPostId = directorPostId,
                    UserId = userId
                });

            const string deletePostSql = """
                DELETE FROM DirectorPost
                WHERE DirectorPostId = @DirectorPostId
                AND UserId = @UserId
                """;

            var rows =
                await connection.ExecuteAsync(
                    deletePostSql,
                    new
                    {
                        DirectorPostId = directorPostId,
                        UserId = userId
                    });

            return rows > 0;
        }
    }
}