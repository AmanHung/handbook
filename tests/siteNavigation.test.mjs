import test from 'node:test';
import assert from 'node:assert/strict';
import { getSiteNavigation, getInitialSiteSection, getTeachingResourceCategory } from '../src/data/siteNavigation.js';
test('原網站選單共用身分判定，只有授權的學員及教師看得到護照，後台限教師及管理者', () => {
  for (const role of ['guest', 'member', 'unknown', undefined]) assert.deepEqual(getSiteNavigation(role).map(item => item.id), ['lookup', 'video', 'shift']);
  for (const role of ['student', 'intern']) assert.deepEqual(getSiteNavigation(role).map(item => item.id), ['lookup', 'video', 'shift', 'passport']);
  for (const role of ['teacher', 'admin']) assert.deepEqual(getSiteNavigation(role).map(item => item.id), ['lookup', 'video', 'shift', 'passport', 'admin']);
});

test('教學資源只保留單一主選單入口，AI 舊網址仍進入 AI 分類', () => {
  for (const role of ['guest', 'member', 'student', 'intern', 'teacher', 'admin']) {
    const nav = getSiteNavigation(role);
    assert.equal(nav.filter(item => item.id === 'video').length, 1);
    assert.equal(nav.find(item => item.id === 'video').label, '教學資源');
    assert.equal(nav.some(item => item.id === 'ai'), false);
  }
  assert.equal(getInitialSiteSection('ai'), 'video');
  assert.equal(getTeachingResourceCategory('ai'), 'ai');
  assert.equal(getInitialSiteSection('video'), 'video');
  assert.equal(getInitialSiteSection('resources'), 'video');
  assert.equal(getTeachingResourceCategory('video'), 'video');
  assert.equal(getInitialSiteSection('unknown'), 'lookup');
});
