CREATE DATABASE Storyhub_DB;
GO
DROP DATABASE Storyhub_DB
USE Storyhub_DB;
GO

CREATE TABLE dbo.Roles
(
    RoleId INT PRIMARY KEY IDENTITY,
    RoleName VARCHAR(20) NOT NULL UNIQUE
);
GO

INSERT INTO dbo.Roles (RoleName)
VALUES
    ('Admin'),
    ('Director'),
    ('Writer'),
    ('Producer');
GO

select * from roles;

CREATE TABLE dbo.Status
(
    StatusId INT PRIMARY KEY IDENTITY(1,1),
    StatusName VARCHAR(20) NOT NULL UNIQUE
);
GO

INSERT INTO dbo.Status (StatusName)
VALUES
    ('Active'),
    ('Suspended'),
    ('Banned'),
    ('Pending');
GO

CREATE TABLE dbo.Users
(
    UserId INT PRIMARY KEY IDENTITY(1,1),

    UserName VARCHAR(30) NOT NULL UNIQUE,

    Email VARCHAR(255) NOT NULL UNIQUE,

    PasswordHash VARCHAR(MAX) NOT NULL,

    ProfileImgUrl VARCHAR(MAX) NULL,

    Location VARCHAR(100) NULL,

    About VARCHAR(500) NULL,

    RoleId INT NOT NULL,

    PhoneNumber VARCHAR(15) NULL,

    StatusId INT NOT NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT GETDATE(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT FK_Users_Role
        FOREIGN KEY (RoleId)
        REFERENCES dbo.Roles(RoleId),

    CONSTRAINT FK_Users_Status
        FOREIGN KEY (StatusId)
        REFERENCES dbo.Status(StatusId)
);
GO

CREATE TABLE dbo.Urls
(
    UrlId INT PRIMARY KEY IDENTITY(1,1),

    UserId INT NOT NULL,

    Url VARCHAR(MAX) NOT NULL,

    CONSTRAINT FK_Urls_User
        FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId)
        ON DELETE CASCADE
);
GO

CREATE TABLE dbo.Follows
(
    FollowingId INT NOT NULL,

    FollowerId INT NOT NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT GETDATE(),

    CONSTRAINT FK_Follows_User
        FOREIGN KEY (FollowingId)
        REFERENCES dbo.Users(UserId)
        ON DELETE CASCADE,

    CONSTRAINT FK_Follows_Follower
        FOREIGN KEY (FollowerId)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT PK_Follows
        PRIMARY KEY (FollowingId, FollowerId)
);
GO

CREATE TABLE dbo.StoryTypes
(
    StoryTypeId INT PRIMARY KEY IDENTITY(1,1),
    StoryTypeName VARCHAR(30) NOT NULL UNIQUE
);
GO

INSERT INTO dbo.StoryTypes (StoryTypeName)
VALUES
    ('Feature Film'),
    ('Short Film'),
    ('Web Series'),
    ('TV Series'),
    ('Documentary');
GO

CREATE TABLE dbo.Genres
(
    GenreId INT PRIMARY KEY IDENTITY(1,1),
    GenreName VARCHAR(30) NOT NULL UNIQUE
);
GO

INSERT INTO dbo.Genres (GenreName)
VALUES
    ('Action'),
    ('Adventure'),
    ('Comedy'),
    ('Crime'),
    ('Drama'),
    ('Fantasy'),
    ('Horror'),
    ('Liminal'),
    ('Mystery'),
    ('Romance'),
    ('Sci-Fi'),
    ('Thriller'),
    ('Historical'),
    ('Musical'),
    ('Psychological'),
    ('Documentary'),
    ('Animation'),
    ('Family'),
    ('Sports'),
    ('War'),
    ('Supernatural');
GO

CREATE TABLE dbo.WriterPost
(
    StoryId INT PRIMARY KEY IDENTITY(1,1),

    UserId INT NOT NULL,

    StoryTypeId INT NOT NULL,

    StoryTitle VARCHAR(100) NOT NULL,

    ThumbnailUrl VARCHAR(MAX) NULL,

    StoryOneLine VARCHAR(250) NOT NULL,

    StorySummary VARCHAR(MAX) NOT NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT GETDATE(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT FK_WriterPost_User
        FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId)
        ON DELETE CASCADE,

    CONSTRAINT FK_WriterPost_StoryType
        FOREIGN KEY (StoryTypeId)
        REFERENCES dbo.StoryTypes(StoryTypeId)
);
GO

CREATE TABLE dbo.WriterPostGenre
(
    StoryId INT NOT NULL,
    GenreId INT NOT NULL,

    CONSTRAINT PK_WriterPostGenre
        PRIMARY KEY (StoryId, GenreId),

    CONSTRAINT FK_WriterPostGenre_Story
        FOREIGN KEY (StoryId)
        REFERENCES dbo.WriterPost(StoryId)
        ON DELETE CASCADE,

    CONSTRAINT FK_WriterPostGenre_Genre
        FOREIGN KEY (GenreId)
        REFERENCES dbo.Genres(GenreId)
        ON DELETE CASCADE
);
GO

CREATE TABLE dbo.StoryLikes
(
    StoryId INT NOT NULL,

    UserId INT NOT NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_StoryLikes_Story
        FOREIGN KEY (StoryId)
        REFERENCES dbo.WriterPost(StoryId)
        ON DELETE CASCADE,

    CONSTRAINT FK_StoryLikes_User
        FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT PK_StoryLikes
        PRIMARY KEY (StoryId, UserId)
);
GO

CREATE TABLE dbo.Comments
(
    CommentId INT PRIMARY KEY IDENTITY(1,1),

    StoryId INT NOT NULL,

    UserId INT NOT NULL,

    Comment VARCHAR(1000) NOT NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT FK_Comments_Story
        FOREIGN KEY (StoryId)
        REFERENCES dbo.WriterPost(StoryId)
        ON DELETE CASCADE,

    CONSTRAINT FK_Comments_User
        FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId)
);
GO

CREATE TABLE dbo.ProducerPost
(
    ProducerPostId INT PRIMARY KEY IDENTITY(1,1),

    UserId INT NOT NULL,

    StoryTypeId INT NOT NULL,

    Budget VARCHAR(50) NULL,

    Description VARCHAR(MAX) NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT GETDATE(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT FK_ProducerPost_User
        FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId)
        ON DELETE CASCADE,

    CONSTRAINT FK_ProducerPost_StoryType
        FOREIGN KEY (StoryTypeId)
        REFERENCES dbo.StoryTypes(StoryTypeId)
);
GO

CREATE TABLE dbo.ProducerPostGenre
(
    ProducerPostId INT NOT NULL,

    GenreId INT NOT NULL,

    CONSTRAINT PK_ProducerPostGenre
        PRIMARY KEY (ProducerPostId, GenreId),

    CONSTRAINT FK_ProducerPostGenre_Post
        FOREIGN KEY (ProducerPostId)
        REFERENCES dbo.ProducerPost(ProducerPostId)
        ON DELETE CASCADE,

    CONSTRAINT FK_ProducerPostGenre_Genre
        FOREIGN KEY (GenreId)
        REFERENCES dbo.Genres(GenreId)
        ON DELETE CASCADE
);
GO

CREATE TABLE dbo.DirectorPost
(
    DirectorPostId INT PRIMARY KEY IDENTITY(1,1),

    UserId INT NOT NULL,

    StoryTypeId INT NOT NULL,

    Description VARCHAR(MAX) NULL,

    CreatedAt DATETIME2 NOT NULL
        DEFAULT GETDATE(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT FK_DirectorPost_User
        FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId)
        ON DELETE CASCADE,

    CONSTRAINT FK_DirectorPost_StoryType
        FOREIGN KEY (StoryTypeId)
        REFERENCES dbo.StoryTypes(StoryTypeId)
);
GO

CREATE TABLE dbo.DirectorPostGenre
(
    DirectorPostId INT NOT NULL,

    GenreId INT NOT NULL,

    CONSTRAINT PK_DirectorPostGenre
        PRIMARY KEY (DirectorPostId, GenreId),

    CONSTRAINT FK_DirectorPostGenre_Post
        FOREIGN KEY (DirectorPostId)
        REFERENCES dbo.DirectorPost(DirectorPostId)
        ON DELETE CASCADE,

    CONSTRAINT FK_DirectorPostGenre_Genre
        FOREIGN KEY (GenreId)
        REFERENCES dbo.Genres(GenreId)
        ON DELETE CASCADE
);
GO

CREATE TABLE dbo.Reports
(
    ReportId INT PRIMARY KEY IDENTITY,

    ReporterId INT NOT NULL,
    ReportedId INT NOT NULL,

    Report VARCHAR(MAX) NOT NULL,

    CONSTRAINT FK_Reports_Reporter
        FOREIGN KEY (ReporterId)
        REFERENCES dbo.Users(UserId)
        ON DELETE CASCADE,

    CONSTRAINT FK_Reports_Reported
        FOREIGN KEY (ReportedId)
        REFERENCES dbo.Users(UserId)
);
GO


CREATE TABLE dbo.ConnectionRequests
(
    RequestId INT PRIMARY KEY IDENTITY(1,1),

    SenderId INT NOT NULL,

    ReceiverId INT NOT NULL,

    Status VARCHAR(20) NOT NULL DEFAULT 'Pending',

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    UpdatedAt DATETIME2 NULL,

    CONSTRAINT CK_ConnectionRequests_Status
        CHECK (Status IN ('Pending', 'Accepted', 'Rejected')),

    CONSTRAINT FK_ConnectionRequests_Sender
        FOREIGN KEY (SenderId)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT FK_ConnectionRequests_Receiver
        FOREIGN KEY (ReceiverId)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT CK_ConnectionRequests_NotSelf
        CHECK (SenderId <> ReceiverId)
);
GO


CREATE TABLE dbo.Messages
(
    MessageId INT PRIMARY KEY IDENTITY(1,1),

    SenderId INT NOT NULL,

    ReceiverId INT NOT NULL,

    Message VARCHAR(MAX) NOT NULL,

    SentAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Messages_Sender
        FOREIGN KEY (SenderId)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT FK_Messages_Receiver
        FOREIGN KEY (ReceiverId)
        REFERENCES dbo.Users(UserId)
);
GO

CREATE TABLE dbo.Connections
(
    ConnectionId INT PRIMARY KEY IDENTITY(1,1),

    UserId1 INT NOT NULL,

    UserId2 INT NOT NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Connections_User1
        FOREIGN KEY (UserId1)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT FK_Connections_User2
        FOREIGN KEY (UserId2)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT CK_Connections_NotSelf
        CHECK (UserId1 <> UserId2),

    CONSTRAINT UQ_Connections_Users
        UNIQUE (UserId1, UserId2)
);
GO

SELECT * FROM Connections;
ALTER TABLE dbo.Messages
ADD IsRead BIT NOT NULL
    CONSTRAINT DF_Messages_IsRead DEFAULT 0;
GO
UPDATE dbo.Messages
SET IsRead = 1;
GO