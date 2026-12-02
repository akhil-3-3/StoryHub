using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;
using StoryHub.Domain.Entities;
using System.Net.Http.Headers;

namespace Storyhub.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly DbConnectionFactory _connectionFactory;

    public UserRepository(DbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
            SELECT
                u.UserId,
                u.UserName,
                u.Email,
                u.PasswordHash,
                u.ProfileImgUrl,
                u.Location,
                u.About,
                u.RoleId,
                r.RoleName,
                u.PhoneNumber,
                u.StatusId,
                u.CreatedAt,
                u.UpdatedAt
            FROM Users u
            INNER JOIN Roles r ON u.RoleId = r.RoleId
            WHERE u.Email = @Email
            """;

        return await connection.QuerySingleOrDefaultAsync<User>(
            sql,
            new { Email = email });
    }

    public async Task<User?> GetByUserNameAsync(string userName)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
            SELECT
                u.UserId,
                u.UserName,
                u.Email,
                u.PasswordHash,
                u.ProfileImgUrl,
                u.Location,
                u.About,
                u.RoleId,
                r.RoleName,
                u.PhoneNumber,
                u.StatusId,
                u.CreatedAt,
                u.UpdatedAt
            FROM Users u
            INNER JOIN Roles r ON u.RoleId = r.RoleId
            WHERE u.UserName = @UserName
            """;

        return await connection.QuerySingleOrDefaultAsync<User>(
            sql,
            new { UserName = userName });
    }

    public async Task<int> CreateAsync(User user)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
            INSERT INTO Users
            (
                UserName,
                Email,
                PasswordHash,
                ProfileImgUrl,
                Location,
                About,
                RoleId,
                PhoneNumber,
                StatusId,
                CreatedAt
            )
            OUTPUT INSERTED.UserId
            VALUES
            (
                @UserName,
                @Email,
                @PasswordHash,
                @ProfileImgUrl,
                @Location,
                @About,
                @RoleId,
                @PhoneNumber,
                @StatusId,
                @CreatedAt
            )
            """;

        return await connection.ExecuteScalarAsync<int>(
            sql,
            user);
    }
    public async Task<User?> GetByIdAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        SELECT
            u.UserId,
            u.UserName,
            u.Email,
            u.PasswordHash,
            u.ProfileImgUrl,
            u.Location,
            u.About,
            u.RoleId,
            r.RoleName,
            u.PhoneNumber,
            u.StatusId,
            u.CreatedAt,
            u.UpdatedAt
        FROM Users u
        INNER JOIN Roles r ON u.RoleId = r.RoleId
        WHERE u.UserId = @UserId
        """;

        return await connection.QuerySingleOrDefaultAsync<User>(
            sql,
            new { UserId = userId });
    }
    public async Task<bool> UpdateProfileAsync(int userId,UpdateProfileRequest request)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
            UPDATE Users
            SET 
                UserName= @UserName,
                ProfileImgUrl = @ProfileImgUrl,
                Location = @Location,
                About = @About,
                PhoneNumber = @PhoneNumber,
                UpdatedAt = GETDATE()
            WHERE UserId = @UserId
            """;
        var rowsAffected = await connection.ExecuteAsync(
            sql,
            new
            {
                UserId = userId,
                request.UserName,
                request.ProfileImgUrl,
                request.Location,
                request.About,
                request.PhoneNumber,
            });
        return rowsAffected > 0;

    }
    public async Task<bool> UpdateProfileImageAsync(int userId, string profileImgUrl)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        UPDATE Users
        SET
            ProfileImgUrl = @ProfileImgUrl,
            UpdatedAt = GETDATE()
        WHERE UserId = @UserId
        """;

        var rows = await connection.ExecuteAsync(
            sql,
            new
            {
                UserId = userId,
                ProfileImgUrl = profileImgUrl
            });

        return rows > 0;
    }
    public async Task<int> AddUrlAsync(int userId, AddUrlRequest request)
    {
        var connection = _connectionFactory.CreateConnection();

        const string sql = """
            INSERT INTO  Urls (UserId, Url)
            OUTPUT INSERTED.UrlId
            VALUES (@UserId, @Url)
            """;
        return await connection.ExecuteScalarAsync<int>(
            sql,
            new
            {
                UserId = userId,
                request.Url
            });
                            
    }

    public async Task<IEnumerable<string>> GetUrlAsync(int userId)

    {

        using var connection = _connectionFactory.CreateConnection();
         
        const string sql = """
            SELECT Url
            FROM Urls
            WHERE UserId = @UserId
            ORDER BY UrlId
            """;
        return await connection.QueryAsync<string>(
            sql,
            new
            {
                UserId = userId
            });

    }
    public async Task<bool>DeleteUrlAsync(int userId, int UrlId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
            DELETE FROM Urls
            WHERE UrlId = @UrlId
            AND UserId = @UserId
            """;

        var rowsAffected = await connection.ExecuteAsync(
            sql,
            new
            {
                UrlId = UrlId,
                UserId = userId
            });
        return rowsAffected > 0;
    }
    public async Task<bool> FollowAsync(int followerId, int followingId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        IF EXISTS
        (
            SELECT 1
            FROM Follows
            WHERE FollowerId = @FollowerId
            AND FollowingId = @FollowingId
        )
            SELECT CAST(0 AS BIT);
        ELSE
        BEGIN
            INSERT INTO Follows
            (
                FollowingId,
                FollowerId,
                CreatedAt
            )
            VALUES
            (
                @FollowingId,
                @FollowerId,
                GETDATE()
            );

            SELECT CAST(1 AS BIT);
        END
        """;

        return await connection.ExecuteScalarAsync<bool>(
            sql,
            new
            {
                FollowerId = followerId,
                FollowingId = followingId
            });
    }
    public async Task<bool> UnfollowAsync(int followerId, int followingId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
            DELETE FROM Follows
            WHERE FollowerId = @FollowerId
            AND FollowingId = @FollowingId
            """;
        var rowsAffected = await connection.ExecuteAsync(
            sql,
            new
            {
                FollowerId = followerId,
                FollowingId = followingId,
            });
        return rowsAffected > 0;

            
    }
    public async Task<IEnumerable<FollowResponse>> GetFollowersAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        SELECT
            u.UserId,
            u.UserName,
            u.ProfileImgUrl
        FROM Follows f
        INNER JOIN Users u
            ON f.FollowerId = u.UserId
        WHERE f.FollowingId = @UserId
        ORDER BY f.CreatedAt DESC
        """;

        return await connection.QueryAsync<FollowResponse>(
            sql,
            new
            {
                UserId = userId
            });
    }
    public async Task<IEnumerable<FollowResponse>> GetFollowingAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        SELECT
            u.UserId,
            u.UserName,
            u.ProfileImgUrl
        FROM Follows f
        INNER JOIN Users u
            ON f.FollowingId = u.UserId
        WHERE f.FollowerId = @UserId
        ORDER BY f.CreatedAt DESC
        """;

        return await connection.QueryAsync<FollowResponse>(
            sql,
            new
            {
                UserId = userId
            });
    }

    public async Task<int> GetFollowerCountAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        SELECT COUNT(*)
        FROM Follows
        WHERE FollowingId = @UserId
        """;

        return await connection.ExecuteScalarAsync<int>(
            sql,
            new
            {
                UserId = userId
            });
    }

    public async Task<int> GetFollowingCountAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        SELECT COUNT(*)
        FROM Follows
        WHERE FollowerId = @UserId
        """;

        return await connection.ExecuteScalarAsync<int>(
            sql,
            new
            {
                UserId = userId
            });
    }

    public async Task<bool> IsFollowingAsync(
        int followerId,
        int followingId)
    {
        using var connection = _connectionFactory.CreateConnection();

        const string sql = """
        SELECT CAST(
            CASE
                WHEN EXISTS
                (
                    SELECT 1
                    FROM Follows
                    WHERE FollowerId = @FollowerId
                    AND FollowingId = @FollowingId
                )
                THEN 1
                ELSE 0
            END
        AS BIT)
        """;

        return await connection.ExecuteScalarAsync<bool>(
            sql,
            new
            {
                FollowerId = followerId,
                FollowingId = followingId
            });
    }
}
