import { callGatewayRaw } from '../../src/core/utils/gateway-client.js';

export function getGatewayDb() {
    return new Proxy({}, {
        get(target, module) {
            if (module === 'entities') {
                return new Proxy({}, {
                    get(target, entityName) {
                        return new Proxy({}, {
                            get(target, methodName) {
                                return async (...args) => {
                                    return await callGatewayRaw({
                                        module: 'entities',
                                        entity: entityName,
                                        method: methodName,
                                        args,
                                        useServiceRole: true
                                    });
                                };
                            }
                        });
                    }
                });
            }

            if (module === 'integrations') {
                return new Proxy({}, {
                    get(target, packageName) {
                        return new Proxy({}, {
                            get(target, methodName) {
                                return async (...args) => {
                                    return await callGatewayRaw({
                                        module: 'integrations',
                                        package: packageName,
                                        method: methodName,
                                        args,
                                        useServiceRole: true
                                    });
                                };
                            }
                        });
                    }
                });
            }

            return new Proxy({}, {
                get(target, methodName) {
                    return async (...args) => {
                        return await callGatewayRaw({
                            module: typeof module === 'string' ? module : String(module),
                            method: methodName,
                            args,
                            useServiceRole: true
                        });
                    };
                }
            });
        }
    });
}
