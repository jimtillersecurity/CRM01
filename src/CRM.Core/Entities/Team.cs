namespace CRM.Core.Entities;

public class Team : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? ManagerId { get; set; }

    public User? Manager { get; set; }
    public ICollection<User> Members { get; set; } = new List<User>();
}
