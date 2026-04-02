import { Tree, formatFiles, names, joinPathFragments } from '@nx/devkit';
import * as path from 'path';

interface ServiceGeneratorSchema {
  resource: string;
  action: 'list' | 'get' | 'create' | 'update' | 'delete' | 'custom';
  name?: string;
}

const ACTION_CONFIG = {
  list: {
    method: 'get',
    pathSuffix: '',
    usesBody: false,
    usesPathParam: false,
    returnsArray: true,
  },
  get: {
    method: 'get',
    pathSuffix: '/{id}',
    usesBody: false,
    usesPathParam: true,
    returnsArray: false,
  },
  create: {
    method: 'post',
    pathSuffix: '',
    usesBody: true,
    usesPathParam: false,
    returnsArray: false,
  },
  update: {
    method: 'put',
    pathSuffix: '/{id}',
    usesBody: true,
    usesPathParam: true,
    returnsArray: false,
  },
  delete: {
    method: 'delete',
    pathSuffix: '/{id}',
    usesBody: false,
    usesPathParam: true,
    returnsArray: false,
  },
  custom: {
    method: 'get',
    pathSuffix: '',
    usesBody: false,
    usesPathParam: false,
    returnsArray: false,
  },
};

function generateHandler(
  resource: string,
  action: string,
  config: typeof ACTION_CONFIG.list,
): string {
  const lines: string[] = [
    `import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';`,
    `import { success, handleError, options, logger } from '@stit/shared';`,
    ``,
    `export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {`,
    `  if (event.httpMethod === 'OPTIONS') return options();`,
    ``,
    `  try {`,
  ];

  if (config.usesPathParam) {
    lines.push(`    const id = event.pathParameters?.id;`);
    lines.push(
      `    if (!id) return { statusCode: 400, headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ error: 'Missing id' }) };`,
    );
    lines.push(``);
  }

  if (config.usesBody) {
    lines.push(`    const body = JSON.parse(event.body || '{}');`);
    lines.push(``);
  }

  lines.push(
    `    logger.info('${action} ${resource}', { ${config.usesPathParam ? 'id, ' : ''}method: event.httpMethod });`,
  );
  lines.push(``);
  lines.push(`    // TODO: implement ${action} logic`);

  if (config.returnsArray) {
    lines.push(`    const items: unknown[] = [];`);
    lines.push(`    return success(items);`);
  } else if (action === 'create') {
    lines.push(`    const created = { id: 'new-id', ...body };`);
    lines.push(`    return success(created, 201);`);
  } else if (action === 'update') {
    lines.push(`    const updated = { id, ...body };`);
    lines.push(`    return success(updated);`);
  } else if (action === 'delete') {
    lines.push(`    return success({ deleted: id });`);
  } else if (action === 'get') {
    lines.push(`    const item = { id };`);
    lines.push(`    return success(item);`);
  } else {
    lines.push(`    return success({ message: '${action} ${resource}' });`);
  }

  lines.push(`  } catch (err) {`);
  lines.push(`    return handleError(err);`);
  lines.push(`  }`);
  lines.push(`};`);
  lines.push(``);

  return lines.join('\n');
}

function generateSpec(
  serviceName: string,
  action: string,
  config: typeof ACTION_CONFIG.list,
): string {
  const lines: string[] = [
    `import { describe, it, expect } from 'vitest';`,
    `import { mockApiEvent } from '@stit/shared';`,
    `import { handler } from './index';`,
    ``,
    `describe('${serviceName} handler', () => {`,
    `  it('handles OPTIONS preflight', async () => {`,
    `    const res = await handler(mockApiEvent({ httpMethod: 'OPTIONS' }));`,
    `    expect(res.statusCode).toBe(200);`,
    `    expect(res.body).toBe('');`,
    `  });`,
    ``,
  ];

  if (config.usesPathParam) {
    lines.push(`  it('returns 400 when id is missing', async () => {`);
    lines.push(
      `    const res = await handler(mockApiEvent({ httpMethod: '${config.method.toUpperCase()}' }));`,
    );
    lines.push(`    expect(res.statusCode).toBe(400);`);
    lines.push(`  });`);
    lines.push(``);
    lines.push(`  it('returns success with valid id', async () => {`);
    if (config.usesBody) {
      lines.push(`    const res = await handler(mockApiEvent({`);
      lines.push(`      httpMethod: '${config.method.toUpperCase()}',`);
      lines.push(`      pathParameters: { id: '123' },`);
      lines.push(`      body: JSON.stringify({ name: 'test' }),`);
      lines.push(`    }));`);
    } else {
      lines.push(`    const res = await handler(mockApiEvent({`);
      lines.push(`      httpMethod: '${config.method.toUpperCase()}',`);
      lines.push(`      pathParameters: { id: '123' },`);
      lines.push(`    }));`);
    }
    lines.push(`    expect(res.statusCode).toBe(${action === 'delete' ? 200 : 200});`);
    lines.push(`  });`);
  } else if (config.usesBody) {
    lines.push(`  it('returns 201 on create', async () => {`);
    lines.push(`    const res = await handler(mockApiEvent({`);
    lines.push(`      httpMethod: '${config.method.toUpperCase()}',`);
    lines.push(`      body: JSON.stringify({ name: 'test' }),`);
    lines.push(`    }));`);
    lines.push(`    expect(res.statusCode).toBe(201);`);
    lines.push(`  });`);
  } else {
    lines.push(`  it('returns success', async () => {`);
    lines.push(
      `    const res = await handler(mockApiEvent({ httpMethod: '${config.method.toUpperCase()}' }));`,
    );
    lines.push(`    expect(res.statusCode).toBe(200);`);
    lines.push(`  });`);
  }

  lines.push(`});`);
  lines.push(``);

  return lines.join('\n');
}

function appendNestedStack(tree: Tree, serviceName: string, className: string) {
  const content = tree.read('template.yaml', 'utf-8');
  if (!content) return;

  const entry = [
    `  ${className}Service:`,
    `    Type: AWS::Serverless::Application`,
    `    Properties:`,
    `      Location: services/${serviceName}/template.yaml`,
    `      Parameters:`,
    `        Environment: !Ref Environment`,
    `        ProjectName: !Ref ProjectName`,
  ].join('\n');

  const emptyMatch = content.match(/^(Resources:\s*)\{\}/m);
  if (emptyMatch) {
    tree.write('template.yaml', content.replace(/^Resources:\s*\{\}/m, `Resources:\n${entry}`));
    return;
  }

  const outputsIdx = content.indexOf('\nOutputs:');
  if (outputsIdx !== -1) {
    tree.write(
      'template.yaml',
      content.slice(0, outputsIdx) + '\n' + entry + content.slice(outputsIdx),
    );
    return;
  }

  tree.write('template.yaml', content + '\n' + entry + '\n');
}

export default async function serviceGenerator(tree: Tree, schema: ServiceGeneratorSchema) {
  const resource = names(schema.resource);
  const action = schema.action;
  const serviceName = schema.name || `${resource.fileName}-${action}`;
  const n = names(serviceName);
  const config = ACTION_CONFIG[action];
  const apiPath = `/${resource.fileName}${config.pathSuffix}`;
  const functionName = `${n.className}Function`;

  const serviceRoot = `services/${n.fileName}`;

  // Create handler
  tree.write(
    joinPathFragments(serviceRoot, 'src/index.ts'),
    generateHandler(resource.fileName, action, config),
  );

  // Create spec
  tree.write(
    joinPathFragments(serviceRoot, 'src/index.spec.ts'),
    generateSpec(n.fileName, action, config),
  );

  // Create template.yaml
  tree.write(
    joinPathFragments(serviceRoot, 'template.yaml'),
    [
      `AWSTemplateFormatVersion: '2010-09-09'`,
      `Transform: AWS::Serverless-2016-10-31`,
      `Description: '${n.fileName} service — ${action} ${resource.fileName}'`,
      ``,
      `Parameters:`,
      `  Environment:`,
      `    Type: String`,
      `  ProjectName:`,
      `    Type: String`,
      ``,
      `Resources:`,
      `  ${functionName}:`,
      `    Type: AWS::Serverless::Function`,
      `    Properties:`,
      `      FunctionName: !Sub '\${ProjectName}-${n.fileName}-\${Environment}'`,
      `      CodeUri: dist/services/${n.fileName}`,
      `      Handler: index.handler`,
      `      Runtime: nodejs20.x`,
      `      Architectures:`,
      `        - x86_64`,
      `      Environment:`,
      `        Variables:`,
      `          ENVIRONMENT: !Ref Environment`,
      `          SERVICE_NAME: ${n.fileName}`,
      `      Events:`,
      `        Api:`,
      `          Type: Api`,
      `          Properties:`,
      `            Path: ${apiPath}`,
      `            Method: ${config.method}`,
      ``,
      `Outputs:`,
      `  ${functionName}Arn:`,
      `    Description: '${n.fileName} Lambda ARN'`,
      `    Value: !GetAtt ${functionName}.Arn`,
      ``,
    ].join('\n'),
  );

  // Create project.json
  tree.write(
    joinPathFragments(serviceRoot, 'project.json'),
    JSON.stringify(
      {
        name: n.fileName,
        tags: ['scope:service', 'type:app'],
        targets: {
          build: {
            executor: '@nx/esbuild:esbuild',
            outputs: ['{options.outputPath}'],
            options: {
              outputPath: `dist/services/${n.fileName}`,
              main: `services/${n.fileName}/src/index.ts`,
              tsConfig: `services/${n.fileName}/tsconfig.lib.json`,
              platform: 'node',
              format: ['cjs'],
              bundle: true,
              external: ['@aws-sdk/*'],
            },
          },
          test: {
            executor: 'nx:run-commands',
            options: {
              command: `vitest run --config vitest.config.ts services/${n.fileName}`,
              cwd: '.',
            },
          },
          deploy: {
            executor: 'nx:run-commands',
            dependsOn: ['build'],
            options: {
              command: "echo 'Deploy via: pnpm sam:deploy:dev (deploys full nested stack)'",
              cwd: '.',
            },
          },
        },
      },
      null,
      2,
    ),
  );

  // Create package.json
  tree.write(
    joinPathFragments(serviceRoot, 'package.json'),
    JSON.stringify({ name: `@stit/${n.fileName}`, version: '0.0.0', private: true }, null, 2),
  );

  // Create tsconfig files
  tree.write(
    joinPathFragments(serviceRoot, 'tsconfig.json'),
    JSON.stringify(
      {
        extends: '../../tsconfig.base.json',
        compilerOptions: { types: ['node'] },
        include: ['src/**/*.ts'],
        references: [{ path: './tsconfig.lib.json' }],
      },
      null,
      2,
    ),
  );

  tree.write(
    joinPathFragments(serviceRoot, 'tsconfig.lib.json'),
    JSON.stringify(
      {
        extends: '../../tsconfig.base.json',
        compilerOptions: {
          outDir: `../../dist/services/${n.fileName}`,
          declaration: true,
          types: ['node'],
        },
        include: ['src/**/*.ts'],
        exclude: ['src/**/*.spec.ts'],
      },
      null,
      2,
    ),
  );

  appendNestedStack(tree, n.fileName, n.className);

  await formatFiles(tree);
}
