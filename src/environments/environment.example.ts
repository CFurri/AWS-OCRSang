// Production Environment Configuration Example
// Copy this file to 'environment.ts' and fill in your actual values

export const environment = {
    production: true,

    // API Gateway URL - Replace with your production API Gateway endpoint
    // Example: 'https://xxxxxxxxxx.execute-api.eu-west-1.amazonaws.com/prod'
    apiGatewayUrl: 'YOUR_PRODUCTION_API_GATEWAY_URL_HERE',

    // AWS S3 Configuration - Replace with your production S3 bucket details
    aws: {
        region: 'eu-west-1', // Change to your AWS region
        bucketName: 'YOUR_PRODUCTION_S3_BUCKET_NAME_HERE',
    }
};
