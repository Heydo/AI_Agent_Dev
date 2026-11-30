import { ChatOpenAI } from '@langchain/openai';
import {
  loadLangChainConfig,
  getApiKeys,
} from '../config/load-langchain-config';

/** DeepSeek 官方 API 的域名，用来判断当前配置是否指向官方服务 */
const DEEPSEEK_OFFICIAL_HOST = 'api.deepseek.com';

/** 创建 key 的控制台地址，报错时直接告诉使用者去哪里申请 */
const DEEPSEEK_KEY_PAGE = 'https://platform.deepseek.com/api_keys';

/**
 * 创建聊天模型实例的函数
 * 该函数会加载配置和API密钥，然后返回一个配置好的ChatOpenAI实例
 * @returns {ChatOpenAI} 返回一个配置好的ChatOpenAI聊天模型实例
 */
export function createChatModel() {
  // 从配置文件中加载语言链的配置信息
  const config = loadLangChainConfig();
  // 获取所需的API密钥信息
  const keys = getApiKeys();

  // 没配 key 时直接失败，避免每次请求只拿到一个看不出原因的 500
  if (!keys.deepseekApiKey) {
    throw new Error(
      `未配置 DEEPSEEK_API_KEY：请在 services/chat/.env 中填写 DeepSeek 的 API key` +
        `（形如 sk-...，到 ${DEEPSEEK_KEY_PAGE} 创建），然后重启 dev 进程。`,
    );
  }

  // 指向 DeepSeek 官方服务时，key 必须是官方签发的 sk-... 形式
  // 常见错误：把其他网关的 key（amux-...、UUID 等）配到官方地址上，请求会返回 401
  if (
    keys.baseUrl?.includes(DEEPSEEK_OFFICIAL_HOST) &&
    !keys.deepseekApiKey.startsWith('sk-')
  ) {
    throw new Error(
      `DEEPSEEK_API_KEY 不是 DeepSeek 官方 API key：官方 key 以 sk- 开头，` +
        `当前值以 "${keys.deepseekApiKey.slice(0, 3)}..." 开头（结尾 ****${keys.deepseekApiKey.slice(-4)}）。` +
        `请到 ${DEEPSEEK_KEY_PAGE} 重新创建；如果要继续用别的网关，` +
        `请把 DEEPSEEK_BASE_URL 改成该网关的地址。`,
    );
  }

  // 返回一个新的ChatOpenAI实例，使用配置文件中的参数和API密钥
  return new ChatOpenAI({
    // 指定使用的模型名称
    model: config.llm.model,
    // 设置温度参数，控制输出的随机性
    temperature: config.llm.temperature,
    // 设置最大令牌数，限制输出的长度
    maxTokens: config.llm.maxTokens,
    // ChatOpenAI 的官方字段名是 apiKey（openAIApiKey 已废弃）
    apiKey: keys.deepseekApiKey,
    // 如果提供了自定义的API基础URL，则设置它
    configuration: keys.baseUrl ? { baseURL: keys.baseUrl } : undefined,
  });
}
