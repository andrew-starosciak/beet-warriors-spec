# Playbook: Unit Tests for EventBus

**Date**: 2026-01-18
**Phase**: 3
**Estimated Time**: 45-60 minutes

## Objective

Create a test project and comprehensive unit tests for the EventBus to verify subscription, unsubscription, publishing, and cleanup functionality.

## Files to Create/Modify

| File | Purpose |
|------|---------|
| `tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj` | Test project file |
| `tests/BeetWarriors.Tests/Events/EventBusTests.cs` | EventBus unit tests |
| `BeetWarriors.slnx` | Add test project to solution |

## Prerequisites

- Phases 1 and 2 complete (EventBus and event types exist)
- .NET SDK installed (net9.0)

## Implementation Steps

### Step 1: Create Test Project Structure

Create directory:
```
tests/BeetWarriors.Tests/
tests/BeetWarriors.Tests/Events/
```

### Step 2: Create Test Project File

**File**: `tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj`

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net9.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <IsPackable>false</IsPackable>
    <IsTestProject>true</IsTestProject>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.*" />
    <PackageReference Include="xunit" Version="2.*" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.*">
      <IncludeAssets>runtime; build; native; contentfiles; analyzers; buildtransitive</IncludeAssets>
      <PrivateAssets>all</PrivateAssets>
    </PackageReference>
    <PackageReference Include="coverlet.collector" Version="6.*">
      <IncludeAssets>runtime; build; native; contentfiles; analyzers; buildtransitive</IncludeAssets>
      <PrivateAssets>all</PrivateAssets>
    </PackageReference>
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\..\src\BeetWarriors\BeetWarriors.csproj" />
  </ItemGroup>

</Project>
```

### Step 3: Update Solution File

**File**: `BeetWarriors.slnx`

```xml
<Solution>
  <Folder Name="/src/">
    <Project Path="src/BeetWarriors/BeetWarriors.csproj" />
  </Folder>
  <Folder Name="/tests/">
    <Project Path="tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj" />
  </Folder>
</Solution>
```

### Step 4: Create EventBus Tests

**File**: `tests/BeetWarriors.Tests/Events/EventBusTests.cs`

```csharp
using BeetWarriors.Events;
using Xunit;

namespace BeetWarriors.Tests.Events;

/// <summary>
/// Unit tests for the EventBus pub/sub system.
/// </summary>
public class EventBusTests : IDisposable
{
    // Test event for use in tests
    private struct TestEvent : IGameEvent
    {
        public int Value { get; init; }
    }

    // Second test event to verify type isolation
    private struct OtherTestEvent : IGameEvent
    {
        public string Message { get; init; }
    }

    public EventBusTests()
    {
        // Clean slate for each test
        EventBus.Clear();
    }

    public void Dispose()
    {
        // Clean up after each test
        EventBus.Clear();
    }

    [Fact]
    public void Subscribe_RegistersHandler()
    {
        // Arrange
        int receivedValue = 0;
        void Handler(TestEvent e) => receivedValue = e.Value;

        // Act
        EventBus.Subscribe<TestEvent>(Handler);

        // Assert
        Assert.Equal(1, EventBus.GetSubscriberCount<TestEvent>());
    }

    [Fact]
    public void Unsubscribe_RemovesHandler()
    {
        // Arrange
        void Handler(TestEvent e) { }
        EventBus.Subscribe<TestEvent>(Handler);

        // Act
        EventBus.Unsubscribe<TestEvent>(Handler);

        // Assert
        Assert.Equal(0, EventBus.GetSubscriberCount<TestEvent>());
    }

    [Fact]
    public void Unsubscribe_NonExistentHandler_DoesNotThrow()
    {
        // Arrange
        void Handler(TestEvent e) { }

        // Act & Assert - should not throw
        var exception = Record.Exception(() => EventBus.Unsubscribe<TestEvent>(Handler));
        Assert.Null(exception);
    }

    [Fact]
    public void Publish_InvokesSubscriber()
    {
        // Arrange
        int receivedValue = 0;
        EventBus.Subscribe<TestEvent>(e => receivedValue = e.Value);

        // Act
        EventBus.Publish(new TestEvent { Value = 42 });

        // Assert
        Assert.Equal(42, receivedValue);
    }

    [Fact]
    public void Publish_WithNoSubscribers_DoesNotThrow()
    {
        // Act & Assert - should not throw
        var exception = Record.Exception(() => EventBus.Publish(new TestEvent { Value = 1 }));
        Assert.Null(exception);
    }

    [Fact]
    public void Publish_InvokesMultipleSubscribers()
    {
        // Arrange
        int callCount = 0;
        EventBus.Subscribe<TestEvent>(_ => callCount++);
        EventBus.Subscribe<TestEvent>(_ => callCount++);
        EventBus.Subscribe<TestEvent>(_ => callCount++);

        // Act
        EventBus.Publish(new TestEvent { Value = 1 });

        // Assert
        Assert.Equal(3, callCount);
    }

    [Fact]
    public void Publish_AllSubscribersReceiveSameEventData()
    {
        // Arrange
        var receivedValues = new List<int>();
        EventBus.Subscribe<TestEvent>(e => receivedValues.Add(e.Value));
        EventBus.Subscribe<TestEvent>(e => receivedValues.Add(e.Value * 2));
        EventBus.Subscribe<TestEvent>(e => receivedValues.Add(e.Value * 3));

        // Act
        EventBus.Publish(new TestEvent { Value = 10 });

        // Assert
        Assert.Contains(10, receivedValues);  // Original value
        Assert.Contains(20, receivedValues);  // Value * 2
        Assert.Contains(30, receivedValues);  // Value * 3
    }

    [Fact]
    public void Clear_RemovesAllSubscribers()
    {
        // Arrange
        EventBus.Subscribe<TestEvent>(_ => { });
        EventBus.Subscribe<TestEvent>(_ => { });
        EventBus.Subscribe<OtherTestEvent>(_ => { });

        // Act
        EventBus.Clear();

        // Assert
        Assert.Equal(0, EventBus.GetSubscriberCount<TestEvent>());
        Assert.Equal(0, EventBus.GetSubscriberCount<OtherTestEvent>());
    }

    [Fact]
    public void DifferentEventTypes_HaveSeparateSubscribers()
    {
        // Arrange
        int testEventCount = 0;
        int otherEventCount = 0;
        EventBus.Subscribe<TestEvent>(_ => testEventCount++);
        EventBus.Subscribe<OtherTestEvent>(_ => otherEventCount++);

        // Act
        EventBus.Publish(new TestEvent { Value = 1 });

        // Assert
        Assert.Equal(1, testEventCount);
        Assert.Equal(0, otherEventCount);
    }

    [Fact]
    public void Publish_InvokesHandlersInSubscriptionOrder()
    {
        // Arrange
        var order = new List<int>();
        EventBus.Subscribe<TestEvent>(_ => order.Add(1));
        EventBus.Subscribe<TestEvent>(_ => order.Add(2));
        EventBus.Subscribe<TestEvent>(_ => order.Add(3));

        // Act
        EventBus.Publish(new TestEvent { Value = 1 });

        // Assert
        Assert.Equal(new[] { 1, 2, 3 }, order);
    }

    [Fact]
    public void Subscribe_SameHandlerTwice_RegistersBoth()
    {
        // Arrange
        int callCount = 0;
        void Handler(TestEvent e) => callCount++;

        EventBus.Subscribe<TestEvent>(Handler);
        EventBus.Subscribe<TestEvent>(Handler);

        // Act
        EventBus.Publish(new TestEvent { Value = 1 });

        // Assert
        Assert.Equal(2, callCount);
        Assert.Equal(2, EventBus.GetSubscriberCount<TestEvent>());
    }

    [Fact]
    public void Unsubscribe_RemovesOnlyOneInstance()
    {
        // Arrange
        int callCount = 0;
        void Handler(TestEvent e) => callCount++;

        EventBus.Subscribe<TestEvent>(Handler);
        EventBus.Subscribe<TestEvent>(Handler);
        EventBus.Unsubscribe<TestEvent>(Handler);

        // Act
        EventBus.Publish(new TestEvent { Value = 1 });

        // Assert
        Assert.Equal(1, callCount);
    }

    [Fact]
    public void GetSubscriberCount_ReturnsZeroForUnknownType()
    {
        // Act & Assert
        Assert.Equal(0, EventBus.GetSubscriberCount<TestEvent>());
    }

    [Fact]
    public void Publish_WithGameEvent_WorksWithRealEventTypes()
    {
        // Arrange - use actual game event type
        PlayerLevelUpEvent? received = null;
        EventBus.Subscribe<PlayerLevelUpEvent>(e => received = e);

        // Act
        EventBus.Publish(new PlayerLevelUpEvent { NewLevel = 5, TotalXP = 1000 });

        // Assert
        Assert.NotNull(received);
        Assert.Equal(5, received.Value.NewLevel);
        Assert.Equal(1000, received.Value.TotalXP);
    }
}
```

## Test Coverage Summary

| Test | Behavior Verified |
|------|-------------------|
| `Subscribe_RegistersHandler` | Handler count increases after subscribe |
| `Unsubscribe_RemovesHandler` | Handler count decreases after unsubscribe |
| `Unsubscribe_NonExistentHandler_DoesNotThrow` | Safe to unsubscribe non-existent handler |
| `Publish_InvokesSubscriber` | Single subscriber receives event data |
| `Publish_WithNoSubscribers_DoesNotThrow` | Safe to publish with no subscribers |
| `Publish_InvokesMultipleSubscribers` | All subscribers are called |
| `Publish_AllSubscribersReceiveSameEventData` | Event data is consistent across handlers |
| `Clear_RemovesAllSubscribers` | All event types cleared |
| `DifferentEventTypes_HaveSeparateSubscribers` | Type safety - events don't cross-notify |
| `Publish_InvokesHandlersInSubscriptionOrder` | FIFO ordering |
| `Subscribe_SameHandlerTwice_RegistersBoth` | Duplicate handlers allowed |
| `Unsubscribe_RemovesOnlyOneInstance` | Unsubscribe removes one at a time |
| `GetSubscriberCount_ReturnsZeroForUnknownType` | Safe count for unknown types |
| `Publish_WithGameEvent_WorksWithRealEventTypes` | Integration with actual event types |

## Acceptance Criteria

- [ ] Test project created at `tests/BeetWarriors.Tests/`
- [ ] Test project references main project
- [ ] Test project added to solution file
- [ ] All 14 test methods implemented
- [ ] All tests pass: `dotnet test`
- [ ] Tests use xUnit framework
- [ ] Tests implement `IDisposable` for cleanup

## Verification Commands

```bash
# Restore packages
dotnet restore

# Build entire solution
dotnet build

# Run all tests
dotnet test

# Run tests with verbose output
dotnet test --logger "console;verbosity=detailed"

# Run specific test class
dotnet test --filter "FullyQualifiedName~EventBusTests"
```

## Next Playbook

After completing this playbook, proceed to `2026-01-18_phase4-integration.md` to integrate the EventBus into Game1.
