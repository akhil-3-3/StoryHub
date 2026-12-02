using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Infrastructure.Repositories
{
    public class ProducerPostRepository : IProducerPostRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public ProducerPostRepository(
            DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<int> CreateProducerPostAsync(
            int userId,
            CreateProducerPostRequest request)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string postSql = """
                INSERT INTO ProducerPost
                (
                    UserId,
                    StoryTypeId,
                    Budget,
                    Description,
                    CreatedAt
                )
                VALUES
                (
                    @UserId,
                    @StoryTypeId,
                    @Budget,
                    @Description,
                    GETDATE()
                );

                SELECT CAST(SCOPE_IDENTITY() AS INT);
                """;

            var producerPostId =
                await connection.ExecuteScalarAsync<int>(
                    postSql,
                    new
                    {
                        UserId = userId,
                        request.StoryTypeId,
                        request.Budget,
                        request.Description
                    });

            foreach (var genreId in request.GenreIds.Distinct())
            {
                const string genreSql = """
                    INSERT INTO ProducerPostGenre
                    (
                        ProducerPostId,
                        GenreId
                    )
                    VALUES
                    (
                        @ProducerPostId,
                        @GenreId
                    );
                    """;

                await connection.ExecuteAsync(
                    genreSql,
                    new
                    {
                        ProducerPostId = producerPostId,
                        GenreId = genreId
                    });
            }

            return producerPostId;
        }

        public async Task<IEnumerable<ProducerPostResponse>>
            GetAllProducerPostsAsync()
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string sql = """
                SELECT
                    pp.ProducerPostId,
                    pp.UserId,
                    u.UserName,
                u.ProfileImgUrl,
                
                    pp.StoryTypeId,
                    st.StoryTypeName,
                    pp.Budget,
                    pp.Description,
                    pp.CreatedAt,
                    g.GenreName
                FROM ProducerPost pp
                INNER JOIN Users u
                    ON pp.UserId = u.UserId
                INNER JOIN StoryTypes st
                    ON pp.StoryTypeId = st.StoryTypeId
                LEFT JOIN ProducerPostGenre ppg
                    ON pp.ProducerPostId = ppg.ProducerPostId
                LEFT JOIN Genres g
                    ON ppg.GenreId = g.GenreId
                ORDER BY pp.CreatedAt DESC
                """;

            var posts = await connection.QueryAsync<
                ProducerPostResponse,
                string,
                ProducerPostResponse>(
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
                .GroupBy(x => x.ProducerPostId)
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

        public async Task<ProducerPostResponse?>
            GetProducerPostByIdAsync(
                int producerPostId)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string sql = """
                SELECT
                    pp.ProducerPostId,
                    pp.UserId,
                    u.UserName,
                u.ProfileImgUrl,
                
                    pp.StoryTypeId,
                    st.StoryTypeName,
                    pp.Budget,
                    pp.Description,
                    pp.CreatedAt,
                    g.GenreName
                FROM ProducerPost pp
                INNER JOIN Users u
                    ON pp.UserId = u.UserId
                INNER JOIN StoryTypes st
                    ON pp.StoryTypeId = st.StoryTypeId
                LEFT JOIN ProducerPostGenre ppg
                    ON pp.ProducerPostId = ppg.ProducerPostId
                LEFT JOIN Genres g
                    ON ppg.GenreId = g.GenreId
                WHERE pp.ProducerPostId = @ProducerPostId
                """;

            var posts = await connection.QueryAsync<
                ProducerPostResponse,
                string,
                ProducerPostResponse>(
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
                    ProducerPostId = producerPostId
                },
                splitOn: "GenreName");

            var result = posts
                .GroupBy(x => x.ProducerPostId)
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

            return result;
        }

        public async Task<bool> UpdateProducerPostAsync(
            int producerPostId,
            int userId,
            CreateProducerPostRequest request)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string checkSql = """
                SELECT COUNT(1)
                FROM ProducerPost
                WHERE ProducerPostId = @ProducerPostId
                AND UserId = @UserId
                """;

            var exists =
                await connection.ExecuteScalarAsync<int>(
                    checkSql,
                    new
                    {
                        ProducerPostId = producerPostId,
                        UserId = userId
                    });

            if (exists == 0)
                return false;

            const string updateSql = """
                UPDATE ProducerPost
                SET
                    StoryTypeId = @StoryTypeId,
                    Budget = @Budget,
                    Description = @Description,
                    UpdatedAt = GETDATE()
                WHERE ProducerPostId = @ProducerPostId
                AND UserId = @UserId
                """;

            await connection.ExecuteAsync(
                updateSql,
                new
                {
                    ProducerPostId = producerPostId,
                    UserId = userId,
                    request.StoryTypeId,
                    request.Budget,
                    request.Description
                });

            const string deleteGenresSql = """
                DELETE FROM ProducerPostGenre
                WHERE ProducerPostId = @ProducerPostId
                """;

            await connection.ExecuteAsync(
                deleteGenresSql,
                new
                {
                    ProducerPostId = producerPostId
                });

            foreach (var genreId in request.GenreIds.Distinct())
            {
                const string insertGenreSql = """
                    INSERT INTO ProducerPostGenre
                    (
                        ProducerPostId,
                        GenreId
                    )
                    VALUES
                    (
                        @ProducerPostId,
                        @GenreId
                    )
                    """;

                await connection.ExecuteAsync(
                    insertGenreSql,
                    new
                    {
                        ProducerPostId = producerPostId,
                        GenreId = genreId
                    });
            }

            return true;
        }

        public async Task<bool> DeleteProducerPostAsync(
            int producerPostId,
            int userId)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string deleteGenresSql = """
                DELETE FROM ProducerPostGenre
                WHERE ProducerPostId = @ProducerPostId
                AND EXISTS
                (
                    SELECT 1
                    FROM ProducerPost
                    WHERE ProducerPostId = @ProducerPostId
                    AND UserId = @UserId
                )
                """;

            await connection.ExecuteAsync(
                deleteGenresSql,
                new
                {
                    ProducerPostId = producerPostId,
                    UserId = userId
                });

            const string deletePostSql = """
                DELETE FROM ProducerPost
                WHERE ProducerPostId = @ProducerPostId
                AND UserId = @UserId
                """;

            var rows =
                await connection.ExecuteAsync(
                    deletePostSql,
                    new
                    {
                        ProducerPostId = producerPostId,
                        UserId = userId
                    });

            return rows > 0;
        }
        public async Task<IEnumerable<ProducerPostResponse>>
    GetProducerPostsByUserIdAsync(int userId)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            const string sql = """
        SELECT
            pp.ProducerPostId,
            pp.UserId,
            u.UserName,
            u.ProfileImgUrl,
            pp.StoryTypeId,
            st.StoryTypeName,
            pp.Budget,
            pp.Description,
            pp.CreatedAt,
            g.GenreName
        FROM ProducerPost pp
        INNER JOIN Users u
            ON pp.UserId = u.UserId
        INNER JOIN StoryTypes st
            ON pp.StoryTypeId = st.StoryTypeId
        LEFT JOIN ProducerPostGenre ppg
            ON pp.ProducerPostId = ppg.ProducerPostId
        LEFT JOIN Genres g
            ON ppg.GenreId = g.GenreId
        WHERE pp.UserId = @UserId
        ORDER BY pp.CreatedAt DESC
        """;

            var posts = await connection.QueryAsync<
                ProducerPostResponse,
                string,
                ProducerPostResponse>(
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

            var result = posts
                .GroupBy(x => x.ProducerPostId)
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