import unittest

import flatbuffers
import numpy as np
from openmeteo_sdk.VariableWithValues import VariableWithValues


class WeatherDependencyTest(unittest.TestCase):
    def test_variable_values_decode_to_numpy_float32(self):
        builder = flatbuffers.Builder(0)
        builder.StartVector(4, 2, 4)
        builder.PrependFloat32(2.0)
        builder.PrependFloat32(1.0)
        values = builder.EndVector()
        builder.StartObject(13)
        builder.PrependUOffsetTRelativeSlot(3, values, 0)
        weather_variable = builder.EndObject()
        builder.Finish(weather_variable)

        decoded = VariableWithValues.GetRootAs(builder.Output(), 0).ValuesAsNumpy()

        np.testing.assert_array_equal(decoded, np.array([1.0, 2.0], dtype=np.float32))


if __name__ == '__main__':
    unittest.main()
