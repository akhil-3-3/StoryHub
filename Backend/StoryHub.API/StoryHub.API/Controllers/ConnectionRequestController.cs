using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StoryHub.Application.Services;

namespace StoryHub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ConnectionRequestController : ControllerBase
{
    private readonly ConnectionRequestService _service;

    public ConnectionRequestController(ConnectionRequestService service)
    {
        _service = service;
    }

    [HttpPost("send/{userId}")]
    public async Task<IActionResult> SendRequest(int userId)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var senderId))
            return Unauthorized();

        try
        {
            var requestId = await _service.SendRequestAsync(senderId, userId);

            return Ok(new
            {
                message = "Connection request sent successfully.",
                requestId
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpGet("received")]
    public async Task<IActionResult> GetReceivedRequests()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var requests = await _service.GetReceivedRequestsAsync(userId);

        return Ok(requests);
    }

    [HttpGet("sent")]
    public async Task<IActionResult> GetSentRequests()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var requests = await _service.GetSentRequestsAsync(userId);

        return Ok(requests);
    }

    [HttpPut("{requestId}/accept")]
    public async Task<IActionResult> AcceptRequest(int requestId)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var receiverId))
            return Unauthorized();

        var success = await _service.AcceptRequestAsync(
            requestId,
            receiverId);

        if (!success)
            return BadRequest(new
            {
                message = "Request not found or already processed."
            });

        return Ok(new
        {
            message = "Connection request accepted."
        });
    }

    [HttpPut("{requestId}/reject")]
    public async Task<IActionResult> RejectRequest(int requestId)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var receiverId))
            return Unauthorized();

        var success = await _service.RejectRequestAsync(
            requestId,
            receiverId);

        if (!success)
            return BadRequest(new
            {
                message = "Request not found or already processed."
            });

        return Ok(new
        {
            message = "Connection request rejected."
        });
    }
    [HttpGet("connections")]
    public async Task<IActionResult> GetConnections()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var connections = await _service.GetConnectionsAsync(userId);

        return Ok(connections);
    }

    [HttpGet("connected/{userId}")]
    public async Task<IActionResult> AreConnected(int userId)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var currentUserId))
            return Unauthorized();

        var connected = await _service.AreConnectedAsync(
            currentUserId,
            userId);

        return Ok(new
        {
            connected
        });
    }
}