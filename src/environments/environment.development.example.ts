// Development Environment Configuration Example
// Copy this file to 'environment.development.ts' and fill in your actual values

export const environment = {
    production: false,

    // API Gateway URL - Replace with your actual API Gateway endpoint
    // Example: 'https://xxxxxxxxxx.execute-api.eu-west-1.amazonaws.com/dev'
    apiGatewayUrl: 'YOUR_API_GATEWAY_URL_HERE',

    // AWS S3 Configuration - Replace with your actual S3 bucket details
    aws: {
        region: 'eu-west-1', // Change to your AWS region
        bucketName: 'YOUR_S3_BUCKET_NAME_HERE',
        // For credentials, you should use AWS Cognito Identity Pool or IAM roles
        // Don't hardcode credentials here in production!
    }
};
