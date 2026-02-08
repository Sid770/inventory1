using Azure;
using Azure.Data.Tables;
using InventoryAPI.Models;

namespace InventoryAPI.Services;

public class InventoryService
{
    private readonly TableClient _inventoryTable;
    private readonly TableClient _movementsTable;

    public InventoryService(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("AzureTableStorage");
        
        _inventoryTable = new TableClient(connectionString, "Inventory");
        _movementsTable = new TableClient(connectionString, "Movements");
        
        _inventoryTable.CreateIfNotExists();
        _movementsTable.CreateIfNotExists();
    }

    // Inventory Items
    public async Task<List<InventoryItem>> GetAllItemsAsync()
    {
        var items = new List<InventoryItem>();
        
        await foreach (var entity in _inventoryTable.QueryAsync<InventoryItemEntity>())
        {
            items.Add(MapToInventoryItem(entity));
        }
        
        return items;
    }

    public async Task<InventoryItem?> GetItemByIdAsync(string id)
    {
        try
        {
            var response = await _inventoryTable.GetEntityAsync<InventoryItemEntity>("INVENTORY", id);
            return MapToInventoryItem(response.Value);
        }
        catch (RequestFailedException)
        {
            return null;
        }
    }

    public async Task<InventoryItem> AddItemAsync(InventoryItem item)
    {
        var entity = MapToEntity(item);
        entity.RowKey = Guid.NewGuid().ToString();
        entity.CreatedAt = DateTime.UtcNow;
        entity.LastUpdated = DateTime.UtcNow;
        
        await _inventoryTable.AddEntityAsync(entity);
        item.Id = entity.RowKey;
        item.CreatedAt = entity.CreatedAt;
        item.LastUpdated = entity.LastUpdated;
        
        return item;
    }

    public async Task<InventoryItem?> UpdateItemAsync(string id, InventoryItem item)
    {
        try
        {
            var existingEntity = await _inventoryTable.GetEntityAsync<InventoryItemEntity>("INVENTORY", id);
            var entity = MapToEntity(item);
            entity.RowKey = id;
            entity.PartitionKey = "INVENTORY";
            entity.CreatedAt = existingEntity.Value.CreatedAt;
            entity.LastUpdated = DateTime.UtcNow;
            entity.ETag = existingEntity.Value.ETag;
            
            await _inventoryTable.UpdateEntityAsync(entity, entity.ETag);
            return MapToInventoryItem(entity);
        }
        catch (RequestFailedException)
        {
            return null;
        }
    }

    public async Task<bool> DeleteItemAsync(string id)
    {
        try
        {
            await _inventoryTable.DeleteEntityAsync("INVENTORY", id);
            return true;
        }
        catch (RequestFailedException)
        {
            return false;
        }
    }

    public async Task<List<InventoryItem>> GetLowStockItemsAsync()
    {
        var items = await GetAllItemsAsync();
        return items.Where(i => i.Quantity <= i.MinimumStock).ToList();
    }

    public async Task<DashboardStats> GetDashboardStatsAsync()
    {
        var items = await GetAllItemsAsync();
        var movements = await GetRecentMovementsAsync(10);
        
        return new DashboardStats
        {
            TotalItems = items.Count,
            TotalValue = items.Sum(i => i.Quantity * i.UnitPrice),
            LowStockItems = items.Count(i => i.Quantity > 0 && i.Quantity <= i.MinimumStock),
            OutOfStockItems = items.Count(i => i.Quantity == 0),
            RecentMovements = movements
        };
    }

    // Stock Movements
    public async Task<List<StockMovement>> GetAllMovementsAsync()
    {
        var movements = new List<StockMovement>();
        
        await foreach (var entity in _movementsTable.QueryAsync<StockMovementEntity>())
        {
            movements.Add(MapToStockMovement(entity));
        }
        
        return movements.OrderByDescending(m => m.Timestamp).ToList();
    }

    public async Task<List<StockMovement>> GetRecentMovementsAsync(int count)
    {
        var movements = await GetAllMovementsAsync();
        return movements.Take(count).ToList();
    }

    public async Task<StockMovement> RecordMovementAsync(StockMovement movement)
    {
        // Get item to update quantity and get name
        var item = await GetItemByIdAsync(movement.ItemId);
        if (item == null)
            throw new ArgumentException("Item not found");

        // Update item quantity
        if (movement.MovementType == "IN")
        {
            item.Quantity += movement.Quantity;
        }
        else if (movement.MovementType == "OUT")
        {
            if (item.Quantity < movement.Quantity)
                throw new InvalidOperationException("Insufficient stock");
            item.Quantity -= movement.Quantity;
        }

        await UpdateItemAsync(movement.ItemId, item);

        // Record movement
        var entity = new StockMovementEntity
        {
            RowKey = Guid.NewGuid().ToString(),
            ItemId = movement.ItemId,
            ItemName = item.Name,
            MovementType = movement.MovementType,
            Quantity = movement.Quantity,
            Reason = movement.Reason,
            PerformedBy = movement.PerformedBy,
            MovementTimestamp = DateTime.UtcNow
        };

        await _movementsTable.AddEntityAsync(entity);
        return MapToStockMovement(entity);
    }

    // Mapping methods
    private InventoryItem MapToInventoryItem(InventoryItemEntity entity)
    {
        return new InventoryItem
        {
            Id = entity.RowKey,
            Name = entity.Name,
            Description = entity.Description,
            Category = entity.Category,
            Quantity = entity.Quantity,
            MinimumStock = entity.MinimumStock,
            UnitPrice = entity.UnitPrice,
            Supplier = entity.Supplier,
            Location = entity.Location,
            CreatedAt = entity.CreatedAt,
            LastUpdated = entity.LastUpdated
        };
    }

    private InventoryItemEntity MapToEntity(InventoryItem item)
    {
        return new InventoryItemEntity
        {
            Name = item.Name,
            Description = item.Description,
            Category = item.Category,
            Quantity = item.Quantity,
            MinimumStock = item.MinimumStock,
            UnitPrice = item.UnitPrice,
            Supplier = item.Supplier,
            Location = item.Location
        };
    }

    private StockMovement MapToStockMovement(StockMovementEntity entity)
    {
        return new StockMovement
        {
            Id = entity.RowKey,
            ItemId = entity.ItemId,
            ItemName = entity.ItemName,
            MovementType = entity.MovementType,
            Quantity = entity.Quantity,
            Reason = entity.Reason,
            PerformedBy = entity.PerformedBy,
            Timestamp = entity.MovementTimestamp
        };
    }
}
