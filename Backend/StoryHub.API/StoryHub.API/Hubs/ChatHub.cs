using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using StoryHub.Application.Services;
using System.Security.Claims;

namespace StoryHub.API.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private readonly MessageService _messageService;

    public ChatHub(MessageService messageService)
    {
        _messageService = messageService;
    }

    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(
            ClaimTypes.NameIdentifier)?.Value;

        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.AddToGroupAsync(
                Context.ConnectionId,
                $"user-{userId}");
        }

        await base.OnConnectedAsync();
    }

    public async Task SendMessage(int receiverId, string message)
    {
        var userIdClaim = Context.User?.FindFirst(
            ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var senderId))
            throw new HubException("Unauthorized.");

        try
        {
            var savedMessage = await _messageService.SendMessageAsync(
                senderId,
                receiverId,
                message);

            await Clients.Group($"user-{receiverId}")
                .SendAsync("ReceiveMessage", savedMessage);

            await Clients.Group($"user-{senderId}")
                .SendAsync("ReceiveMessage", savedMessage);
        }
        catch (Exception ex)
        {
            throw new HubException(ex.Message);
        }
    }
}