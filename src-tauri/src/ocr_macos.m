#import <Foundation/Foundation.h>
#import <AppKit/AppKit.h>
#import <PDFKit/PDFKit.h>
#import <Vision/Vision.h>
#include <stdlib.h>

// Returned strings belong to the caller and must be freed with free().
char *foundry_ocr_pdf_page(const char *path, unsigned int page_index) {
    @autoreleasepool {
        NSString *file = [NSString stringWithUTF8String:path];
        PDFDocument *document = [[PDFDocument alloc] initWithURL:[NSURL fileURLWithPath:file]];
        PDFPage *page = [document pageAtIndex:page_index];
        if (!page) return NULL;
        NSRect bounds = [page boundsForBox:kPDFDisplayBoxMediaBox];
        if (bounds.size.width <= 0 || bounds.size.height <= 0) return NULL;
        // Limit memory for oversized pages while preserving a useful OCR resolution.
        CGFloat scale = MIN(2.0, 4000.0 / MAX(bounds.size.width, bounds.size.height));
        size_t width = (size_t)ceil(bounds.size.width * scale);
        size_t height = (size_t)ceil(bounds.size.height * scale);
        CGColorSpaceRef color = CGColorSpaceCreateDeviceRGB();
        CGContextRef context = CGBitmapContextCreate(NULL, width, height, 8, 0, color, (CGBitmapInfo)kCGImageAlphaPremultipliedLast);
        CGColorSpaceRelease(color);
        if (!context) return NULL;
        CGContextSetRGBFillColor(context, 1, 1, 1, 1);
        CGContextFillRect(context, CGRectMake(0, 0, width, height));
        CGContextScaleCTM(context, scale, scale);
        CGContextTranslateCTM(context, -bounds.origin.x, -bounds.origin.y);
        [page drawWithBox:kPDFDisplayBoxMediaBox toContext:context];
        CGImageRef image = CGBitmapContextCreateImage(context);
        CGContextRelease(context);
        if (!image) return NULL;
        VNRecognizeTextRequest *request = [[VNRecognizeTextRequest alloc] init];
        request.recognitionLevel = VNRequestTextRecognitionLevelAccurate;
        request.usesLanguageCorrection = YES;
        request.automaticallyDetectsLanguage = YES;
        VNImageRequestHandler *handler = [[VNImageRequestHandler alloc] initWithCGImage:image options:@{}];
        NSError *error = nil;
        BOOL ok = [handler performRequests:@[request] error:&error];
        CGImageRelease(image);
        if (!ok) return NULL;
        NSMutableArray<NSString *> *lines = [NSMutableArray array];
        for (VNRecognizedTextObservation *observation in request.results) {
            VNRecognizedText *candidate = [observation topCandidates:1].firstObject;
            if (candidate.string.length) [lines addObject:candidate.string];
        }
        return strdup([[lines componentsJoinedByString:@"\n"] UTF8String]);
    }
}
