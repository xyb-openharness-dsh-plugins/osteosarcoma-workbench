/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（骨肉瘤 · 小骨肉宝 OsteoPal · 罕见病 #57）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（osteosarcoma-main）。
 * `API_PREFIX` 必须为包名 slug（osteosarcoma-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'osteosarcoma-main'
export const PACKAGE_NAME = '@xyb-community/osteosarcoma-workbench'
export const API_PREFIX = 'osteosarcoma'
export const HOME_DIR = 'osteosarcoma'
export const DB_FILE = 'osteosarcoma_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7857
