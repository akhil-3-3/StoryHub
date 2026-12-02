using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Infrastructure.Repositories;

public class MessageRepository : IMessageRepository
{
    private readonly DbConnectionFactory _connectionFactory;

    public MessageRepository(DbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<MessageResponse> SendMessageAsync(
        int senderId,
        int receiverId,
        string message)
    {
        using var connection = _connectionFactory.CreateConnection();

        return await connection.QuerySingleAsync<MessageResponse>(
            """
            INSERT INTO dbo.Messages
                (SenderId, ReceiverId, Message)
            OUTPUT
                INSERTED.MessageId,
                INSERTED.SenderId,
                INSERTED.ReceiverId,
                INSERTED.Message,
                INSERTED.SentAt,
                INSERTED.IsRead
            VALUES
                (@SenderId, @ReceiverId, @Message);
            """,
            new
            {
                SenderId = senderId,
                ReceiverId = receiverId,
                Message = message
            });
    }

    public async Task<List<MessageResponse>> GetConversationAsync(
        int userId1,
        int userId2)
    {
        using var connection = _connectionFactory.CreateConnection();

        var result = await connection.QueryAsync<MessageResponse>(
            """
            SELECT
                MessageId,
                SenderId,
                ReceiverId,
                Message,
                SentAt,
                IsRead
            FROM dbo.Messages
            WHERE
                (SenderId = @UserId1 AND ReceiverId = @UserId2)
                OR
                (SenderId = @UserId2 AND ReceiverId = @UserId1)
            ORDER BY SentAt ASC, MessageId ASC;
            """,
            new
            {
                UserId1 = userId1,
                UserId2 = userId2
            });

        return result.ToList();
    }

    public async Task<int> GetUnreadCountAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        return await connection.ExecuteScalarAsync<int>(
            """
            SELECT COUNT(*)
            FROM dbo.Messages
            WHERE ReceiverId = @UserId
              AND IsRead = 0;
            """,
            new { UserId = userId });
    }

    public async Task<bool> MarkConversationAsReadAsync(
        int receiverId,
        int senderId)
    {
        using var connection = _connectionFactory.CreateConnection();

        var rows = await connection.ExecuteAsync(
            """
            UPDATE dbo.Messages
            SET IsRead = 1
            WHERE ReceiverId = @ReceiverId
              AND SenderId = @SenderId
              AND IsRead = 0;
            """,
            new
            {
                ReceiverId = receiverId,
                SenderId = senderId
            });

        return rows > 0;
    }
}