using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Infrastructure.Repositories
{
    public class FeedRepository : IFeedRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public FeedRepository(
            DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<IEnumerable<FeedPostResponse>> GetFeedAsync(
            int userId)
        {
            using var connection =
                _connectionFactory.CreateConnection();

            var sql = @"
                SELECT
                    'Writer' AS PostType,
                    wp.StoryId AS PostId,
                    wp.UserId,
                    u.UserName,
                    u.ProfileImgUrl,
                    wp.StoryTypeId,
                    st.StoryTypeName,
                    wp.StorySummary AS Description,
                    wp.StoryTitle,
                    wp.StoryOneLine,
                    wp.ThumbnailUrl,
                    CAST(NULL AS DECIMAL(18,2)) AS Budget,
                    wp.CreatedAt,

                    STUFF((
                        SELECT ', ' + g.GenreName
                        FROM WriterPostGenre wpg
                        INNER JOIN Genres g
                            ON g.GenreId = wpg.GenreId
                        WHERE wpg.StoryId = wp.StoryId
                        FOR XML PATH(''), TYPE
                    ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') AS GenreNames

                FROM WriterPost wp

                INNER JOIN Follows f
                    ON f.FollowingId = wp.UserId
                    AND f.FollowerId = @UserId

                INNER JOIN Users u
                    ON u.UserId = wp.UserId

                INNER JOIN StoryTypes st
                    ON st.StoryTypeId = wp.StoryTypeId


                UNION ALL


                SELECT
                    'Producer' AS PostType,
                    pp.ProducerPostId AS PostId,
                    pp.UserId,
                    u.UserName,
                    u.ProfileImgUrl,
                    pp.StoryTypeId,
                    st.StoryTypeName,
                    pp.Description,
                    CAST(NULL AS NVARCHAR(255)) AS StoryTitle,
                    CAST(NULL AS NVARCHAR(MAX)) AS StoryOneLine,
                    CAST(NULL AS NVARCHAR(500)) AS ThumbnailUrl,
                    pp.Budget,
                    pp.CreatedAt,

                    STUFF((
                        SELECT ', ' + g.GenreName
                        FROM ProducerPostGenre ppg
                        INNER JOIN Genres g
                            ON g.GenreId = ppg.GenreId
                        WHERE ppg.ProducerPostId = pp.ProducerPostId
                        FOR XML PATH(''), TYPE
                    ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') AS GenreNames

                FROM ProducerPost pp

                INNER JOIN Follows f
                    ON f.FollowingId = pp.UserId
                    AND f.FollowerId = @UserId

                INNER JOIN Users u
                    ON u.UserId = pp.UserId

                INNER JOIN StoryTypes st
                    ON st.StoryTypeId = pp.StoryTypeId


                UNION ALL


                SELECT
                    'Director' AS PostType,
                    dp.DirectorPostId AS PostId,
                    dp.UserId,
                    u.UserName,
                    u.ProfileImgUrl,
                    dp.StoryTypeId,
                    st.StoryTypeName,
                    dp.Description,
                    CAST(NULL AS NVARCHAR(255)) AS StoryTitle,
                    CAST(NULL AS NVARCHAR(MAX)) AS StoryOneLine,
                    CAST(NULL AS NVARCHAR(500)) AS ThumbnailUrl,
                    CAST(NULL AS DECIMAL(18,2)) AS Budget,
                    dp.CreatedAt,

                    STUFF((
                        SELECT ', ' + g.GenreName
                        FROM DirectorPostGenre dpg
                        INNER JOIN Genres g
                            ON g.GenreId = dpg.GenreId
                        WHERE dpg.DirectorPostId = dp.DirectorPostId
                        FOR XML PATH(''), TYPE
                    ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') AS GenreNames

                FROM DirectorPost dp

                INNER JOIN Follows f
                    ON f.FollowingId = dp.UserId
                    AND f.FollowerId = @UserId

                INNER JOIN Users u
                    ON u.UserId = dp.UserId

                INNER JOIN StoryTypes st
                    ON st.StoryTypeId = dp.StoryTypeId

                ORDER BY CreatedAt DESC;
            ";

            var rows =
                await connection.QueryAsync<FeedPostDbRow>(
                    sql,
                    new { UserId = userId });

            return rows.Select(row => new FeedPostResponse
            {
                PostType = row.PostType,
                PostId = row.PostId,
                UserId = row.UserId,
                UserName = row.UserName,
                ProfileImgUrl = row.ProfileImgUrl,
                StoryTypeId = row.StoryTypeId,
                StoryTypeName = row.StoryTypeName,
                Description = row.Description,
                StoryTitle = row.StoryTitle,
                StoryOneLine = row.StoryOneLine,
                ThumbnailUrl = row.ThumbnailUrl,
                Budget = row.Budget,
                CreatedAt = row.CreatedAt,

                Genres = string.IsNullOrWhiteSpace(row.GenreNames)
                    ? new List<string>()
                    : row.GenreNames
                        .Split(
                            ", ",
                            StringSplitOptions.RemoveEmptyEntries)
                        .ToList()
            });
        }

        private class FeedPostDbRow
        {
            public string PostType { get; set; } = string.Empty;

            public int PostId { get; set; }

            public int UserId { get; set; }

            public string UserName { get; set; } = string.Empty;

            public string? ProfileImgUrl { get; set; }

            public int StoryTypeId { get; set; }

            public string StoryTypeName { get; set; } = string.Empty;

            public string Description { get; set; } = string.Empty;

            public string? StoryTitle { get; set; }

            public string? StoryOneLine { get; set; }

            public string? ThumbnailUrl { get; set; }

            public decimal? Budget { get; set; }

            public DateTime CreatedAt { get; set; }

            public string? GenreNames { get; set; }
        }
    }
}