using Microsoft.AspNetCore.Mvc;
using InventoryAPI.Models;
using InventoryAPI.Services;

namespace InventoryAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InventoryController : ControllerBase
{
    private readonly InventoryService _service;

    public InventoryController(InventoryService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<List<InventoryItem>>> GetAll()
    {
        var items = await _service.GetAllItemsAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<InventoryItem>> GetById(string id)
    {
        var item = await _service.GetItemByIdAsync(id);
        if (item == null)
            return NotFound();
        return Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<InventoryItem>> Create([FromBody] InventoryItem item)
    {
        var created = await _service.AddItemAsync(item);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<InventoryItem>> Update(string id, [FromBody] InventoryItem item)
    {
        var updated = await _service.UpdateItemAsync(id, item);
        if (updated == null)
            return NotFound();
        return Ok(updated);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var success = await _service.DeleteItemAsync(id);
        if (!success)
            return NotFound();
        return NoContent();
    }

    [HttpGet("low-stock")]
    public async Task<ActionResult<List<InventoryItem>>> GetLowStock()
    {
        var items = await _service.GetLowStockItemsAsync();
        return Ok(items);
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardStats>> GetDashboard()
    {
        var stats = await _service.GetDashboardStatsAsync();
        return Ok(stats);
    }
}

[ApiController]
[Route("api/[controller]")]
public class MovementsController : ControllerBase
{
    private readonly InventoryService _service;

    public MovementsController(InventoryService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<List<StockMovement>>> GetAll()
    {
        var movements = await _service.GetAllMovementsAsync();
        return Ok(movements);
    }

    [HttpPost]
    public async Task<ActionResult<StockMovement>> Create([FromBody] StockMovement movement)
    {
        try
        {
            var created = await _service.RecordMovementAsync(movement);
            return Ok(created);
        }
        catch (ArgumentException ex)
        {
            return NotFound(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }
}
