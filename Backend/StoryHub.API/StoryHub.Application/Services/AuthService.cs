using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;
using StoryHub.Domain.Entities;
using BCrypt;

namespace Storyhub.Application.Services;

public class AuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IJwtService _jwtService;

    public AuthService(IUserRepository userRepository, IJwtService jwtService)
    {
        _userRepository = userRepository;
        _jwtService = jwtService;
    }

    public async Task<int> RegisterAsync(RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.UserName))
            throw new ArgumentException("Username is required.");

        if (string.IsNullOrWhiteSpace(request.Email))
            throw new ArgumentException("Email is required.");

        if (string.IsNullOrWhiteSpace(request.Password))
            throw new ArgumentException("Password is required.");

        if (string.IsNullOrWhiteSpace(request.Role))
            throw new ArgumentException("Please select a role.");

        var existingUser =
            await _userRepository.GetByUserNameAsync(request.UserName);

        if (existingUser != null)
            throw new ArgumentException("Username already exists.");

        var existingEmail =
            await _userRepository.GetByEmailAsync(request.Email);

        if (existingEmail != null)
            throw new ArgumentException("Email already exists.");

        int roleId;

        switch (request.Role)
        {
            case "Writer":
                roleId = 3;
                break;

            case "Director":
                roleId = 2;
                break;

            case "Producer":
                roleId = 4;
                break;

            default:
                throw new ArgumentException("Invalid role selected.");
        }

        var passwordHash =
            BCrypt.Net.BCrypt.HashPassword(request.Password);

        var user = new User
        {
            UserName = request.UserName,
            Email = request.Email,
            PasswordHash = passwordHash,

            RoleId = roleId,
            StatusId = 1,

            CreatedAt = DateTime.UtcNow
        };

        return await _userRepository.CreateAsync(user);
    }

    public async Task<string> LoginAsync(LoginRequest request)
    {
        // Find user
        var user = await _userRepository.GetByEmailAsync(request.Email);

        if (user == null)
            return "Email does not exist";

        // Check password
        var passwordValid =
            BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);

        if (!passwordValid)
            return "Wrong password";

        // Check account status
        if (user.StatusId != 1)
            return "Account is not active";

        var token = _jwtService.GenerateToken(
            user.UserId,
            user.UserName,
            user.RoleName);

        return token;
    }

    public async Task LoginAsync(Microsoft.AspNetCore.Identity.Data.LoginRequest request)
    {
        throw new NotImplementedException();
    }
}