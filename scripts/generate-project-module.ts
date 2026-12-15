// scripts/generate-module.ts
import fs from 'node:fs';
import path from 'node:path';

const rawName = process.argv[2];

if (!rawName) {
  console.error('Thiếu tên module. Ví dụ: npm run g:module -- project');
  process.exit(1);
}

const name = rawName.trim().toLowerCase();
const baseDir = path.resolve(process.cwd(), 'modules', name);

const files = [
  `application/errors/${name}-not-found.error.ts`,
  `application/errors/${name}-key-already-exists.error.ts`,
  `application/errors/${name}-access-denied.error.ts`,
  `application/errors/${name}-member-not-found.error.ts`,
  `application/services/${name}-authorization.service.ts`,
  `application/use-cases/create-${name}.use-case.ts`,
  `application/use-cases/list-${name}s.use-case.ts`,
  `application/use-cases/get-${name}-by-id.use-case.ts`,
  `application/use-cases/get-${name}-by-key.use-case.ts`,
  `application/use-cases/update-${name}.use-case.ts`,
  `application/use-cases/delete-${name}.use-case.ts`,
  `application/use-cases/archive-${name}.use-case.ts`,
  `application/use-cases/restore-${name}.use-case.ts`,
  `application/use-cases/add-${name}-member.use-case.ts`,
  `application/use-cases/list-${name}-members.use-case.ts`,
  `application/use-cases/update-${name}-member.use-case.ts`,
  `application/use-cases/remove-${name}-member.use-case.ts`,
  `domain/entities/${name}.entity.ts`,
  `domain/entities/${name}-member.entity.ts`,
  `domain/entities/${name}-role.entity.ts`,
  `domain/enums/${name}-type.enum.ts`,
  `domain/enums/${name}-template.enum.ts`,
  `domain/enums/${name}-role.enum.ts`,
  `domain/repositories/${name}.repository.ts`,
  `domain/repositories/${name}-member.repository.ts`,
  `domain/repositories/${name}-role.repository.ts`,
  `infrastructure/persistence/entities/${name}.orm-entity.ts`,
  `infrastructure/persistence/entities/${name}-member.orm-entity.ts`,
  `infrastructure/persistence/entities/${name}-role.orm-entity.ts`,
  `infrastructure/persistence/mappers/${name}.mapper.ts`,
  `infrastructure/persistence/mappers/${name}-member.mapper.ts`,
  `infrastructure/persistence/repositories/${name}.repository.impl.ts`,
  `infrastructure/persistence/repositories/${name}-member.repository.impl.ts`,
  `infrastructure/persistence/repositories/${name}-role.repository.impl.ts`,
  `presentation/controllers/${name}.controller.ts`,
  `presentation/http/dtos/create-${name}.dto.ts`,
  `presentation/http/dtos/update-${name}.dto.ts`,
  `presentation/http/dtos/list-${name}s.dto.ts`,
  `presentation/http/dtos/${name}-response.dto.ts`,
  `presentation/http/dtos/${name}-list-response.dto.ts`,
  `presentation/http/dtos/add-${name}-member.dto.ts`,
  `presentation/http/dtos/${name}-member-response.dto.ts`,
  `${name}.module.ts`,
];

let createdCount = 0;

for (const relativeFile of files) {
  const fullPath = path.join(baseDir, relativeFile);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(fullPath, '', 'utf8');
    createdCount++;
  }
}

console.log(
  `Hoàn tất tại modules/${name}/ (tạo mới ${createdCount}/${files.length} file).`,
);
