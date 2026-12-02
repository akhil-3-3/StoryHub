using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StoryHub.Application.Services;
using System.Security.Claims;

namespace StoryHub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MessageController : ControllerBase
{
    private readonly MessageService _messageService;

    public MessageController(MessageService messageService)
    {
        _messageService = messageService;
    }

    private int? GetCurrentUserId()
    {
        var claim = User.FindFirst(
            ClaimTypes.NameIdentifier)?.Value;

        return int.TryParse(claim, out var userId)
            ? userId
            : null;
    }

    [HttpGet("conversation/{userId}")]
    public async Task<IActionResult> GetConversation(int userId)
    {
        var currentUserId = GetCurrentUserId();

        if (currentUserId == null)
            return Unauthorized();

        try
        {
            var messages = await _messageService.GetConversationAsync(
                currentUserId.Value,
                userId);

            return Ok(messages);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var currentUserId = GetCurrentUserId();

        if (currentUserId == null)
            return Unauthorized();

        var count = await _messageService.GetUnreadCountAsync(
            currentUserId.Value);

        return Ok(new { count });
    }

    [HttpPut("conversation/{userId}/read")]
    public async Task<IActionResult> MarkConversationAsRead(int userId)
    {
        var currentUserId = GetCurrentUserId();

        if (currentUserId == null)
            return Unauthorized();

        try
        {
            await _messageService.MarkConversationAsReadAsync(
                currentUserId.Value,
                userId);

            var count = await _messageService.GetUnreadCountAsync(
                currentUserId.Value);

            return Ok(new { count });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}