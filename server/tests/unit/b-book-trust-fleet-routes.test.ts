import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import express from 'express';
import jwt from 'jsonwebtoken';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { getPermissionsForRole } from '../../config/permissions.js';
import { normalizeToInternalSymbol } from '../../markets/kraken-symbol-resolver.js';
import { normaliseAlertActor } from '../../services/system-alerts.js';

const singlePath = '/active-engine/book-recheck/:symbol';
const bulkPath = '/active-engine/book-rechecks';
const fixtureKey = 'local-mounted-recheck-fixture';

function parse(name: string) {
  return ts.createSourceFile(name, readFileSync(name, 'utf8'), ts.ScriptTarget.Latest, true);
}

function callSource(ast: ts.SourceFile, method: string, ...args: string[]) {
  const found: string[] = [];
  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && node.expression.getText(ast) === method
        && args.every((arg, index) => node.arguments[index]?.getText(ast) === arg)) found.push(node.getText(ast));
    ts.forEachChild(node, visit);
  }
  visit(ast);
  expect(found, `${method} ${args.join(' ')}`).toHaveLength(1);
  return found[0];
}

const bindFixtureImports: ts.TransformerFactory<ts.SourceFile> = (context) => {
  const visit: ts.Visitor = (node) => {
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      return context.factory.updateCallExpression(
        node, context.factory.createIdentifier('load'), node.typeArguments, node.arguments,
      );
    }
    return ts.visitEachChild(node, visit, context);
  };
  return (source) => ts.visitEachChild(source, visit, context);
};

describe('#1226 book re-check routes mounted under the actual API prefix', () => {
  it('authenticates, gates bulk by system-management permission and keeps account and actor separate', async () => {
    const app = express();
    const apiRouter = express.Router();
    const accounts = {
      'authenticated-admin': { role: 'admin', isAdmin: true },
      'authenticated-owner': { role: 'owner', isAdmin: true },
    };
    const single = vi.fn(async () => ({ accepted: true }));
    const row = { symbol: 'SOL/USD', status: 'queued', requestId: 'fixture-request', accepted: true };
    const bulk = vi.fn(async () => [row]);
    const importAdapter = vi.fn(() => ({ krakenWebSocketAdapter: { requestBookRecheck: single, requestBookFleetRecheck: bulk } }));
    const load = async (path: string) => {
      switch (path) {
        case './exchanges/kraken/kraken-websocket-adapter.js': return importAdapter();
        case './markets/kraken-symbol-resolver.js': return { normalizeToInternalSymbol };
        case './services/system-alerts.js': return { normaliseAlertActor };
        default: throw new Error(`Unexpected dependency ${path}`);
      }
    };

    // Load the actual two registrations and middleware without booting the
    // databases, sockets and trading workers used elsewhere by registerRoutes.
    const ast = parse('server/routes.ts');
    const middleware = ['authenticateToken', 'requirePermission'].map((name) => {
      const source = ast.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === name);
      expect(source, name).toBeDefined();
      return source!.getText(ast);
    });
    const registrations = [singlePath, bulkPath].map((path) => callSource(ast, 'apiRouter.post', `'${path}'`));
    const mount = callSource(parse('server/index.ts'), 'app.use', "'/api'", 'apiRouter');
    const source = [...middleware, ...registrations, mount].join('\n');
    const code = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022 },
      transformers: { before: [bindFixtureImports] },
    }).outputText;
    app.use(express.json());
    new Function('app', 'apiRouter', 'storage', 'jwt', 'JWT_SECRET', 'getPermissionsForRole', 'load', code)(
      app, apiRouter, { getUser: async (id: keyof typeof accounts) => accounts[id] }, jwt, fixtureKey, getPermissionsForRole, load,
    );

    const server = app.listen(0, '127.0.0.1');
    try {
      await once(server, 'listening');
      const send = (path: string, id: keyof typeof accounts | null, body: object) => {
        const headers = { 'content-type': 'application/json' } as Record<string, string>;
        if (id) headers.authorization = `Bearer ${jwt.sign({ id, username: id }, fixtureKey)}`;
        return fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api${path}`, {
          method: 'POST', headers, body: JSON.stringify(body),
        });
      };
      expect((await send(bulkPath, null, { by: 'codex-b' })).status).toBe(401);
      expect((await send(bulkPath, 'authenticated-admin', { by: 'codex-b' })).status).toBe(403);
      expect((await send(bulkPath, 'authenticated-owner', { by: 'invalid actor' })).status).toBe(400);
      expect((await send(bulkPath, 'authenticated-owner', { by: 'codex-b', symbols: ['SOL/USD'] })).status).toBe(400);
      expect((await send(`${bulkPath}/SOL%2FUSD`, 'authenticated-owner', { by: 'codex-b' })).status).toBe(404);
      expect(importAdapter).not.toHaveBeenCalled();

      const singleResponse = await send('/active-engine/book-recheck/SOL%2FUSD', 'authenticated-admin', { by: 'codex-b' });
      expect(singleResponse.status).toBe(202);
      expect(await singleResponse.json()).toEqual({ symbol: 'SOL/USD', accepted: true });
      expect(single).toHaveBeenCalledExactlyOnceWith('SOL/USD', 'codex-b', 'authenticated-admin');
      expect(bulk).not.toHaveBeenCalled();

      const bulkResponse = await send(bulkPath, 'authenticated-owner', { by: 'codex-b' });
      expect(bulkResponse.status).toBe(202);
      expect(await bulkResponse.json()).toEqual({ members: [row] });
      expect(bulk).toHaveBeenCalledExactlyOnceWith('authenticated-owner', 'codex-b');
      expect(importAdapter).toHaveBeenCalledTimes(2);
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  });
});
