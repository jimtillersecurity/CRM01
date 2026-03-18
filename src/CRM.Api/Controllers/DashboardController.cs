using CRM.Core.Interfaces;
using CRM.Shared.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

public class DashboardController : BaseApiController
{
    private readonly IUnitOfWork _unitOfWork;

    public DashboardController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<IActionResult> GetSummary()
    {
        var totalLeads = await _unitOfWork.Leads.Query().CountAsync();

        var opportunities = await _unitOfWork.Opportunities.Query()
            .Include(o => o.Stage)
            .ToListAsync();

        var opportunitiesByStage = opportunities
            .Where(o => o.Stage != null)
            .GroupBy(o => o.Stage!.Name)
            .Select(g => new OpportunityStageCount
            {
                StageName = g.Key,
                Count = g.Count(),
                TotalValue = g.Sum(o => o.Amount)
            })
            .OrderBy(s => s.StageName)
            .ToList();

        var pipelineValue = opportunities.Sum(o => o.Amount);
        var wonCount = opportunities.Count(o => o.WonAt.HasValue);
        var lostCount = opportunities.Count(o => o.LostAt.HasValue);

        var recentActivities = await _unitOfWork.Activities.Query()
            .Include(a => a.AssignedTo)
            .OrderByDescending(a => a.CreatedAt)
            .Take(10)
            .Select(a => new RecentActivityDto
            {
                Id = a.Id,
                Type = a.Type,
                Subject = a.Subject,
                IsCompleted = a.IsCompleted,
                CreatedAt = a.CreatedAt,
                AssignedToName = a.AssignedTo != null ? a.AssignedTo.DisplayName : null
            })
            .ToListAsync();

        var summary = new DashboardSummaryDto
        {
            TotalLeads = totalLeads,
            TotalOpportunities = opportunities.Count,
            PipelineValue = pipelineValue,
            WonCount = wonCount,
            LostCount = lostCount,
            OpportunitiesByStage = opportunitiesByStage,
            RecentActivities = recentActivities
        };

        return OkResponse(summary);
    }
}

public class DashboardSummaryDto
{
    public int TotalLeads { get; set; }
    public int TotalOpportunities { get; set; }
    public decimal PipelineValue { get; set; }
    public int WonCount { get; set; }
    public int LostCount { get; set; }
    public List<OpportunityStageCount> OpportunitiesByStage { get; set; } = new();
    public List<RecentActivityDto> RecentActivities { get; set; } = new();
}

public class OpportunityStageCount
{
    public string StageName { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal TotalValue { get; set; }
}

public class RecentActivityDto
{
    public Guid Id { get; set; }
    public CRM.Core.Enums.ActivityType Type { get; set; }
    public string Subject { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? AssignedToName { get; set; }
}
