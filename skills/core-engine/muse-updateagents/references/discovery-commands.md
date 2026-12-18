# Discovery Commands Reference

Quick reference for manual workspace inspection when automated tools are unavailable.

## Command Discovery

### Package.json scripts
```bash
# Modern: gojq or jq, fallback rga -> rg -> grep
gojq '.scripts' package.json 2>/dev/null || jq '.scripts' package.json 2>/dev/null || rga -A 20 '"scripts"' package.json 2>/dev/null || rg -A 20 '"scripts"' package.json 2>/dev/null || grep -A 20 '"scripts"' package.json
```

### Makefile targets
```bash
make -n 2>/dev/null || (rga "^[a-zA-Z]" Makefile 2>/dev/null || rg "^[a-zA-Z]" Makefile) | choose 0 -d: 2>/dev/null || cat Makefile | grep "^[a-zA-Z]" | cut -d: -f1
```

### NPM/Yarn/Pnpm commands
```bash
fd -d 1 "^(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$" 2>/dev/null || ls package-lock.json yarn.lock pnpm-lock.yaml 2>/dev/null
gojq -r '.packageManager' package.json 2>/dev/null || jq -r '.packageManager' package.json 2>/dev/null
```

### Python projects
```bash
rga -A 10 "\[tool\." pyproject.toml 2>/dev/null || rg -A 10 "\[tool\." pyproject.toml 2>/dev/null || grep -A 10 "\[tool\." pyproject.toml 2>/dev/null
bat requirements.txt 2>/dev/null | head -20 || head -20 requirements.txt 2>/dev/null
rga -A 5 "install_requires" setup.py 2>/dev/null || rg -A 5 "install_requires" setup.py 2>/dev/null || grep -A 5 "install_requires" setup.py
```

### Go projects
```bash
bat go.mod 2>/dev/null | head -20 || head -20 go.mod 2>/dev/null
go list -m all 2>/dev/null | head -10
```

### Rust projects
```bash
rga -A 10 "\[dependencies\]" Cargo.toml 2>/dev/null || rg -A 10 "\[dependencies\]" Cargo.toml 2>/dev/null || grep -A 10 "\[dependencies\]" Cargo.toml
```

## Structure Analysis

### Directory layout
```bash
# Top-level structure (modern: eza first, lsd fallback, then classic ls)
eza -D 2>/dev/null || lsd -d */ 2>/dev/null || ls -la | grep "^d"

# Source directories (fd in place of find)
fd -t d -d 2 "^(src|lib|app|packages)$" 2>/dev/null || find . -maxdepth 2 -type d \( -name "src" -o -name "lib" -o -name "app" -o -name "packages" \)

# Component patterns
(fd "([cC]omponent|\.component\.)" 2>/dev/null || find . -name "*.component.*" -o -name "*Component.*") | head -10
```

### File type distribution
```bash
(fd -e ts -e tsx -e js -e jsx 2>/dev/null || find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \)) | wc -l
(fd -e py 2>/dev/null || find . -type f -name "*.py") | wc -l
(fd -e go 2>/dev/null || find . -type f -name "*.go") | wc -l
(fd -e rs 2>/dev/null || find . -type f -name "*.rs") | wc -l
```

## Pattern Detection

### Import/export patterns
```bash
# TypeScript/JavaScript (rga -> rg -> grep)
(rga "export (default|const|function)" src/ -g "*.ts" -g "*.tsx" 2>/dev/null || rg "export (default|const|function)" src/ -g "*.ts" -g "*.tsx" 2>/dev/null || grep -rnE "export (default|const|function)" src/ --include="*.ts" --include="*.tsx") | head -10

# Python
(rga "(def |class )" src/ -g "*.py" 2>/dev/null || rg "(def |class )" src/ -g "*.py" 2>/dev/null || grep -rnE "(def |class )" src/ --include="*.py") | head -10

# Go
(rga "func " . -g "*.go" -g "!*_test.go" 2>/dev/null || rg "func " . -g "*.go" -g "!*_test.go" 2>/dev/null || grep -rn "func " . --include="*.go" --exclude="*_test.go") | head -10
```

### Testing patterns
```bash
# Test file locations
(fd "(\.test\.|\.spec\.)" 2>/dev/null || find . -type f \( -name "*.test.*" -o -name "*.spec.*" \)) | head -10

# Test framework detection
(rga "describe\(|it\(|test\(" . -g "*.test.*" -g "*.spec.*" 2>/dev/null || rg "describe\(|it\(|test\(" . -g "*.test.*" -g "*.spec.*" 2>/dev/null || grep -rnE "describe\(|it\(|test\(" . --include="*.test.*" --include="*.spec.*") | head -5
(rga "(pytest|unittest)" . -g "*.py" 2>/dev/null || rg "(pytest|unittest)" . -g "*.py" 2>/dev/null || grep -rnE "(pytest|unittest)" . --include="*.py") | head -5
```

### Configuration files
```bash
# Common config files
fd -d 1 "^(\.eslintrc|\.prettierrc|tsconfig\.json|vite\.config|next\.config|tailwind\.config)" 2>/dev/null || find . -maxdepth 1 \( -name ".eslintrc*" -o -name ".prettierrc*" -o -name "tsconfig.json" -o -name "vite.config*" -o -name "next.config*" -o -name "tailwind.config*" \)

# CI/CD
fd "\.(yml|yaml)$" .github/workflows/ 2>/dev/null || find .github/workflows/ -type f \( -name "*.yml" -o -name "*.yaml" \) 2>/dev/null
```

## Gotcha Detection

### Environment variables
```bash
(rga "(process\.env|import\.meta\.env|os\.environ)" . -g "*.ts" -g "*.js" -g "*.py" 2>/dev/null || rg "(process\.env|import\.meta\.env|os\.environ)" . -g "*.ts" -g "*.js" -g "*.py" 2>/dev/null || grep -rnE "(process\.env|import\.meta\.env|os\.environ)" . --include="*.ts" --include="*.js" --include="*.py") | head -10
bat .env.example .env.template 2>/dev/null || cat .env.example .env.template 2>/dev/null
```

### TODOs and FIXMEs
```bash
(rga "(TODO|FIXME|HACK|XXX)" . -g "*.ts" -g "*.js" -g "*.py" -g "*.go" 2>/dev/null || rg "(TODO|FIXME|HACK|XXX)" . -g "*.ts" -g "*.js" -g "*.py" -g "*.go" 2>/dev/null || grep -rnE "(TODO|FIXME|HACK|XXX)" . --include="*.ts" --include="*.js" --include="*.py" --include="*.go") | head -10
```

### Deprecated code
```bash
(rga "(@deprecated|DEPRECATED)" . -g "*.ts" -g "*.js" -g "*.py" 2>/dev/null || rg "(@deprecated|DEPRECATED)" . -g "*.ts" -g "*.js" -g "*.py" 2>/dev/null || grep -rnE "(@deprecated|DEPRECATED)" . --include="*.ts" --include="*.js" --include="*.py") | head -10
```

## Integration Tool Commands

### cavemem
```bash
cavemem extract --format markdown
cavemem list --recent 10
cavemem search "build command"
```

### codegraph
```bash
codegraph analyze --format markdown
codegraph dependencies
codegraph architecture
```

### rtk
```bash
rtk scan --full
rtk conventions
rtk commands
```

### memoryagent
```bash
memoryagent capture --scope workspace
memoryagent list --workspace
memoryagent export --format markdown
```

### ponytail
```bash
ponytail extract --workspace
ponytail recent --limit 20
ponytail context --format markdown
```
