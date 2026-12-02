using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Infrastructure.Repositories;

public class ConnectionRepository : IConnectionRepository
{
    private readonly DbConnectionFactory _connectionFactory;

    public ConnectionRepository(DbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task CreateConnectionAsync(int userId1, int userId2)
    {
        using var connection = _connectionFactory.CreateConnection();

        var firstUserId = Math.Min(userId1, userId2);
        var secondUserId = Math.Max(userId1, userId2);

        await connection.ExecuteAsync(
            """
            INSERT INTO Connections
                (UserId1, UserId2)
            VALUES
                (@UserId1, @UserId2)
            """,
            new
            {
                UserId1 = firstUserId,
                UserId2 = secondUserId
            });
    }

    public async Task<bool> AreConnectedAsync(int userId1, int userId2)
    {
        using var connection = _connectionFactory.CreateConnection();

        return await connection.ExecuteScalarAsync<bool>(
            """
            SELECT CASE
                WHEN EXISTS
                (
                    SELECT 1
                    FROM Connections
                    WHERE
                        (UserId1 = @UserId1 AND UserId2 = @UserId2)
                        OR
                        (UserId1 = @UserId2 AND UserId2 = @UserId1)
                )
                THEN CAST(1 AS BIT)
                ELSE CAST(0 AS BIT)
            END
            """,
            new { UserId1 = userId1, UserId2 = userId2 });
    }

    public async Task<List<ConnectionRequestResponse>> GetConnectionsAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        var result = await connection.QueryAsync<ConnectionRequestResponse>(
            """
            SELECT
                u.UserId,
                u.UserName,
                u.ProfileImgUrl,
                'Accepted' AS Status,
                c.CreatedAt
            FROM Connections c
            INNER JOIN Users u
                ON
                    (c.UserId1 = @UserId AND u.UserId = c.UserId2)
                    OR
                    (c.UserId2 = @UserId AND u.UserId = c.UserId1)
            WHERE
                c.UserId1 = @UserId
                OR c.UserId2 = @UserId
            ORDER BY c.CreatedAt DESC
            """,
            new { UserId = userId });

        return result.ToList();
    }
}