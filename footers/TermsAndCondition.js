import React from 'react';
import { View, Text, ImageBackground, ScrollView } from 'react-native';
import COLORS from '../colors';

const TermsAndCondition = ({}) => {
  const termsText = `
1. The Service of the App reserves the right to any update and change this agreement from time to time without notice to notify you by posting an updated version of the Terms on the App.

2. Any new features that augment or enhance the current Service, including the release of tools and resources, shall be subject to this agreement.

3. Continued use of the Service after any such changes shall constitute your consent to such changes.

4. If you do not agree to these changes, then you must stop using the Service. If you do not stop using the Service, then your use of the Service will be changed to an updated version.

5. You may not use the Service for any illegal activities. You must not, in the use of the Service, violate any laws in your jurisdiction.

6. Do not upload any documents with illegal material.

7. Users have the right to verify the accuracy of their Data and ask for it to be updated or corrected.

8. The Service does not warrant that the service will be uninterrupted, timely, secure, or error-free.

9. The Service does not warrant that any errors in the service will be corrected.
  `;

  return (
    <ImageBackground source={require('../assets/bgimage.jpg')} style={{ flex: 1 }}>
      <ScrollView>
        <View style={{ paddingHorizontal: 25, paddingVertical:30 }}>
          <Text style={{ color: COLORS.hex, fontSize: 37, fontWeight: 'bold', marginBottom: 10, paddingBottom: 30 }}>
            Terms & Conditions
          </Text>
          <Text style={{ color: COLORS.black, fontSize: 18, marginVertical: 10 }}>
            {termsText}
          </Text>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

export default TermsAndCondition;
