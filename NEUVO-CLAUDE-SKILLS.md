# NEUVO Claude Code Skills Documentation

> Phase 0 - Skills Configuration

## Skills Strategy

This project uses Claude Code skills to enhance development capabilities for:
- Frontend development
- React/Next.js
- TypeScript
- Animation (GSAP, Motion)
- 3D/WebGL (Three.js, R3F)
- Performance optimization
- Accessibility

## Available Skills

### Core Skills (Built-in)

| Skill | Purpose | Status |
|-------|---------|--------|
| unit-testing | Testing best practices | Available |
| e2e-testing | End-to-end testing | Available |
| integration-testing | Integration testing patterns | Available |
| clean-code | Code quality principles | Available |

### Recommended Skills

Based on the project requirements, the following skills are recommended:

| Skill | Source | Purpose | Installation |
|-------|--------|---------|--------------|
| playwright-real-browser | Official | Browser automation | Recommended |
| dataviz | Official | Data visualization | Optional |

### Project-Specific Skills

For a Next.js + 3D project, we may want to consider:
- Skills covering React best practices
- Skills covering animation libraries
- Skills covering WebGL/Three.js

## Skills Configuration

### .claude Directory Structure

```
neuvo/
├── .claude/
│   └── skills/           # Project-specific skills
├── .claude/settings.json # Claude Code settings
└── .claude/commands/    # Custom slash commands
```

### Settings Configuration

```json
{
  "permissions": {
    "allow": [
      "npm:*",
      "npx:*"
    ]
  },
  "model": "claude-3-5-sonnet-20241022",
  "maxTokens": 4096
}
```

## Skill Usage Guidelines

### When to Use Skills

| Skill | When to Invoke | Purpose |
|-------|---------------|---------|
| unit-testing | Before writing tests | Get testing patterns |
| e2e-testing | Before e2e tests | Get testing framework guidance |
| integration-testing | Before integration tests | Get integration patterns |
| clean-code | During code review | Ensure code quality |
| playwright-real-browser | For browser testing | Automated UI testing |

### How to Invoke Skills

```
/<skill-name>
```

Example:
```
/unit-testing
```

## Custom Commands

### Recommended Commands

Create custom slash commands in `.claude/commands/`:

```
neuvo/
├── .claude/
│   └── commands/
│       ├── /build-3d.md      # Build 3D scene
│       ├── /animate.md        # Add animation
│       └── /optimize.md       # Performance optimization
```

## Skill Maintenance

### Updating Skills
- Review skills periodically
- Remove outdated skills
- Add new relevant skills
- Check for conflicts

### Skill Quality
- Verify skill sources
- Check compatibility
- Ensure documentation
- Monitor for issues

## Future Skill Additions

### Potential Skills to Add

| Skill | Purpose | Priority |
|-------|---------|----------|
| react-advanced | React advanced patterns | High |
| three-js | Three.js specific guidance | High |
| gsap | GSAP animation patterns | High |
| accessibility | A11y best practices | High |
| performance | Performance optimization | High |

### Skill Evaluation Criteria

Before adding a skill:
1. Is it from a trusted source?
2. Is it actively maintained?
3. Is it relevant to this project?
4. Does it conflict with existing skills?
5. Is the documentation clear?

## Security Considerations

### Trusted Sources Only
- Official Anthropic skills
- Well-maintained community skills
- Verified repositories

### Untrusted Sources
- Random npm packages claiming to be skills
- Unverified third-party skills
- Skills without documentation

### Installation Safety
- Review skill code before installing
- Check for malicious patterns
- Verify dependencies
- Test in isolated environment first

## Documentation

### Skill Documentation
Each skill should include:
- Clear purpose description
- Usage instructions
- Examples
- Compatibility notes
- Version information

## Skills Index

| Skill Name | Status | Source | Purpose |
|------------|--------|--------|---------|
| unit-testing | Available | Built-in | Testing patterns |
| e2e-testing | Available | Built-in | E2E testing |
| integration-testing | Available | Built-in | Integration testing |
| clean-code | Available | Built-in | Code quality |
| playwright-real-browser | Recommended | Official | Browser automation |
| dataviz | Optional | Official | Visualization |

## Installation Instructions

### Built-in Skills
Available automatically - no installation needed.

### Official Skills
```bash
# Install from Claude Code skill marketplace
/claude-code-guide
# Navigate to skill installation
```

### Custom Skills
Create in `.claude/skills/` directory following Claude Code conventions.

## Maintenance Schedule

| Check | Frequency | Action |
|-------|-----------|--------|
| Skill review | Monthly | Check for updates |
| Compatibility | Per update | Verify working |
| Quality | Quarterly | Review and optimize |
| Security | Per new skill | Audit code |

## Notes

- Skills enhance development but don't replace judgment
- Always verify skill recommendations
- Report issues with skills
- Contribute improvements when possible
