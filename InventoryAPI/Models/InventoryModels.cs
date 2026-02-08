using Azure;
using Azure.Data.Tables;

namespace InventoryAPI.Models;

public class InventoryItemEntity : ITableEntity
{
    public string PartitionKey { get; set; } = "INVENTORY";
    public string RowKey { get; set; } = Guid.NewGuid().ToString();
    public ETag ETag { get; set; }
    public DateTimeOffset? Timestamp { get; set; }
    
    // Custom Properties
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public int MinimumStock { get; set; }
    public double UnitPrice { get; set; }
    public string Supplier { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
}

public class StockMovementEntity : ITableEntity
{
    public string PartitionKey { get; set; } = "MOVEMENT";
    public string RowKey { get; set; } = Guid.NewGuid().ToString();
    public ETag ETag { get; set; }
    public DateTimeOffset? Timestamp { get; set; }
    
    // Custom Properties
    public string ItemId { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public string MovementType { get; set; } = string.Empty; // "IN" or "OUT"
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string PerformedBy { get; set; } = string.Empty;
    public DateTime MovementTimestamp { get; set; } = DateTime.UtcNow;
}

public class InventoryItem
{
    public string? Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public int MinimumStock { get; set; }
    public double UnitPrice { get; set; }
    public string Supplier { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public DateTime? CreatedAt { get; set; }
    public DateTime? LastUpdated { get; set; }
}

public class StockMovement
{
    public string? Id { get; set; }
    public string ItemId { get; set; } = string.Empty;
    public string? ItemName { get; set; }
    public string MovementType { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string PerformedBy { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

public class DashboardStats
{
    public int TotalItems { get; set; }
    public double TotalValue { get; set; }
    public int LowStockItems { get; set; }
    public int OutOfStockItems { get; set; }
    public List<StockMovement> RecentMovements { get; set; } = new();
}
