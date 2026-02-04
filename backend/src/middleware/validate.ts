import { Response, NextFunction, Request } from 'express'
import { validationResult, ValidationChain } from 'express-validator'

/**
 * 扩展Express Request接口以包含用户信息
 */
interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    name: string
  }
}

/**
 * 验证中间件
 * 处理express-validator验证结果，统一返回格式
 */

/**
 * 执行验证并处理结果
 * 如果验证失败，返回400状态码和详细错误信息
 * @param req - 请求对象
 * @param res - 响应对象
 * @param next - 下一个中间件函数
 */
export const validate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    /**
     * 构建验证错误消息
     */
    const errorMessages = errors.array().map((error) => {
      if ('path' in error && 'msg' in error) {
        return `${error.path}: ${error.msg}`
      }
      return error.msg
    })

    /**
     * 返回统一错误格式
     */
    res.status(400).json({
      success: false,
      message: '请求参数验证失败',
      errors: errorMessages,
      code: 400,
    })
    return
  }

  next()
}

/**
 * 创建验证链中间件
 * @param validations - 验证链数组
 * @returns 包含验证中间件的数组
 */
export const createValidationMiddleware = (validations: ValidationChain[]): (ValidationChain | typeof validate)[] => {
  return [...validations, validate]
}

export default validate
