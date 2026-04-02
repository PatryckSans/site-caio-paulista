import { Tree, formatFiles, names, joinPathFragments, readJson, writeJson } from '@nx/devkit';

interface LibGeneratorSchema {
  name: string;
}

export default async function libGenerator(tree: Tree, schema: LibGeneratorSchema) {
  const n = names(schema.name);
  const libRoot = `libs/${n.fileName}`;

  tree.write(
    joinPathFragments(libRoot, 'src/index.ts'),
    `// @stit/${n.fileName} — barrel export\n`,
  );

  tree.write(
    joinPathFragments(libRoot, 'package.json'),
    JSON.stringify(
      { name: `@stit/${n.fileName}`, version: '0.0.0', private: true, main: './src/index.ts' },
      null,
      2,
    ),
  );

  tree.write(
    joinPathFragments(libRoot, 'project.json'),
    JSON.stringify(
      {
        name: n.fileName,
        tags: ['scope:shared', 'type:lib'],
        targets: {
          build: {
            executor: '@nx/esbuild:esbuild',
            outputs: ['{options.outputPath}'],
            options: {
              outputPath: `dist/libs/${n.fileName}`,
              main: `libs/${n.fileName}/src/index.ts`,
              tsConfig: `libs/${n.fileName}/tsconfig.lib.json`,
              platform: 'node',
              format: ['cjs'],
              bundle: true,
              external: ['@aws-sdk/*'],
            },
          },
          test: {
            executor: 'nx:run-commands',
            options: {
              command: `vitest run --config vitest.config.ts libs/${n.fileName}`,
              cwd: '.',
            },
          },
        },
      },
      null,
      2,
    ),
  );

  tree.write(
    joinPathFragments(libRoot, 'tsconfig.json'),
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
    joinPathFragments(libRoot, 'tsconfig.lib.json'),
    JSON.stringify(
      {
        extends: '../../tsconfig.base.json',
        compilerOptions: {
          outDir: `../../dist/libs/${n.fileName}`,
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

  // Register path alias in tsconfig.base.json
  const tsconfigPath = 'tsconfig.base.json';
  const tsconfig = readJson(tree, tsconfigPath);
  const alias = `@stit/${n.fileName}`;
  if (!tsconfig.compilerOptions.paths[alias]) {
    tsconfig.compilerOptions.paths[alias] = [`libs/${n.fileName}/src/index.ts`];
    writeJson(tree, tsconfigPath, tsconfig);
  }

  await formatFiles(tree);
}
