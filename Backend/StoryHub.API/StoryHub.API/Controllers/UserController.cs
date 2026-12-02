using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Storyhub.Application.Services;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;
using System.Security.Claims;

namespace Storyhub.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly IUserRepository _userRepository;

    public UserController(
        AuthService authService,
        IUserRepository userRepository)
    {
        _authService = authService;
        _userRepository = userRepository;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        var result = await _authService.RegisterAsync(request);

        return Ok(result);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var result = await _authService.LoginAsync(request);

        if (result == "Email does not exist")
            return Unauthorized(result);

        if (result == "Wrong password")
            return Unauthorized(result);

        if (result == "Account is not active")
            return Unauthorized(result);

        return Ok(result);
    }

    [HttpGet("profile")]
    [Authorize]
    public async Task<IActionResult> GetProfile()
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var user = await _userRepository.GetByIdAsync(userId);

        if (user == null)
            return NotFound();

        return Ok(new
        {
            user.UserId,
            user.UserName,
            user.Email,
            user.ProfileImgUrl,
            user.Location,
            user.About,
            user.RoleId,
            user.RoleName,
            user.PhoneNumber,
            user.CreatedAt
        });
    }

    [HttpPut("profile")]
    [Authorize]
    public async Task<IActionResult> UpdateProfile(
    UpdateProfileRequest request)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var updated =
            await _userRepository.UpdateProfileAsync(
                userId,
                request);

        if (!updated)
            return NotFound();

        return Ok("Profile updated successfully");
    }
    [HttpPost("profile-image")]
    [Authorize]
    public async Task<IActionResult> UploadProfileImage(IFormFile file)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        if (file == null || file.Length == 0)
            return BadRequest("Please select an image");

        var allowedExtensions = new[]
        {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    };

        var extension =
            Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
            return BadRequest("Only JPG, JPEG, PNG and WEBP images are allowed");

        var uploadsFolder = Path.Combine(
            Directory.GetCurrentDirectory(),
            "wwwroot",
            "uploads",
            "profiles");

        Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}{extension}";

        var filePath = Path.Combine(
            uploadsFolder,
            fileName);

        using var stream = new FileStream(
            filePath,
            FileMode.Create);

        await file.CopyToAsync(stream);

        var imageUrl =
            $"/uploads/profiles/{fileName}";

        var updated =
            await _userRepository.UpdateProfileImageAsync(
                userId,
                imageUrl);

        if (!updated)
            return BadRequest("Failed to update profile image");

        return Ok(new
        {
            profileImgUrl = imageUrl
        });
    }
    [HttpPost("urls")]
    [Authorize]
    public async Task<IActionResult> AddUrl(AddUrlRequest request)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var urlId =
            await _userRepository.AddUrlAsync(userId, request);

        return Ok(new
        {
            UrlId = urlId,
            Message = "URL added successfully"
        });
    }

    [HttpGet("urls")]
    [Authorize]
    public async Task<IActionResult> GetUrls()
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var urls =
            await _userRepository.GetUrlAsync(userId);

        return Ok(urls);
    }

    [HttpDelete("urls/{urlId}")]
    [Authorize]
    public async Task<IActionResult> DeleteUrl(int urlId)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var deleted =
            await _userRepository.DeleteUrlAsync(
                userId,
                urlId);

        if (!deleted)
            return NotFound();

        return Ok("URL deleted successfully");
    }
    [HttpPost("follow/{userId}")]
    [Authorize]
    public async Task<IActionResult> Follow(int userId)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var followerId))
            return Unauthorized();

        if (followerId == userId)
            return BadRequest("You cannot follow yourself");

        var followed =
            await _userRepository.FollowAsync(
                followerId,
                userId);

        if (!followed)
            return BadRequest("Already following this user");

        return Ok("User followed successfully");
    }

    [HttpDelete("unfollow/{userId}")]
    [Authorize]
    public async Task<IActionResult> Unfollow(int userId)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var followerId))
            return Unauthorized();

        var unfollowed =
            await _userRepository.UnfollowAsync(
                followerId,
                userId);

        if (!unfollowed)
            return NotFound();

        return Ok("User unfollowed successfully");
    }

    [HttpGet("followers")]
    [Authorize]
    public async Task<IActionResult> GetFollowers()
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var followers =
            await _userRepository.GetFollowersAsync(userId);

        return Ok(followers);
    }

    [HttpGet("following")]
    [Authorize]
    public async Task<IActionResult> GetFollowing()
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var following =
            await _userRepository.GetFollowingAsync(userId);

        return Ok(following);
    }
    [HttpGet("{userId}/followers/count")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFollowerCount(int userId)
    {
        var count =
            await _userRepository.GetFollowerCountAsync(userId);

        return Ok(new
        {
            userId,
            followerCount = count
        });
    }

    [HttpGet("{userId}/following/count")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFollowingCount(int userId)
    {
        var count =
            await _userRepository.GetFollowingCountAsync(userId);

        return Ok(new
        {
            userId,
            followingCount = count
        });
    }

    [HttpGet("{userId}/is-following")]
    [Authorize]
    public async Task<IActionResult> IsFollowing(int userId)
    {
        var userIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!int.TryParse(userIdClaim, out var followerId))
            return Unauthorized();

        var following =
            await _userRepository.IsFollowingAsync(
                followerId,
                userId);

        return Ok(new
        {
            userId,
            isFollowing = following
        });
    }
    [HttpGet("{userId}/public-profile")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicProfile(int userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);

        if (user == null)
            return NotFound("User not found");

        var followerCount =
            await _userRepository.GetFollowerCountAsync(userId);

        var followingCount =
            await _userRepository.GetFollowingCountAsync(userId);

        return Ok(new
        {
            user.UserId,
            user.UserName,
            user.ProfileImgUrl,
            user.Location,
            user.About,
            user.RoleId,
            user.RoleName,
            user.CreatedAt,
            FollowerCount = followerCount,
            FollowingCount = followingCount
        });
    }
}